import * as SQLite from "expo-sqlite";

class VolatileStorageEngine {
  constructor() {
    this.collections = {}; 
    this.counters = {};    
  }

  ensureCollection(name) {
    if (!this.collections[name]) {
      this.collections[name] = [];
      this.counters[name] = 1;
    }
  }

  addRecord(collection, fields, values) {
    this.ensureCollection(collection);

    const record = {};
    fields.forEach((field, index) => {
      record[field] = values[index];
    });

    if (!record.id) {
      record.id = this.counters[collection]++;
    } else if (record.id >= this.counters[collection]) {
      this.counters[collection] = record.id + 1;
    }

    this.collections[collection].push(record);
    return record.id;
  }

  fetchRecords(collection, predicate) {
    if (!this.collections[collection]) return [];
    const data = [...this.collections[collection]];
    return predicate ? data.filter(predicate) : data;
  }

  modifyRecords(collection, fields, values, predicate) {
    if (!this.collections[collection]) return 0;
    let count = 0;
    
    this.collections[collection] = this.collections[collection].map(item => {
      if (!predicate || predicate(item)) {
        fields.forEach((f, i) => (item[f] = values[i]));
        count++;
      }
      return item;
    });
    
    return count;
  }

  removeRecords(collection, predicate) {
    if (!this.collections[collection]) return 0;
    const initialSize = this.collections[collection].length;
    this.collections[collection] = this.collections[collection].filter(item => 
      predicate ? !predicate(item) : false
    );
    return initialSize - this.collections[collection].length;
  }
}

const mockEngine = new VolatileStorageEngine();

const SqlInterpreter = {
  analyze(query, args = []) {
    const cleanQuery = query.trim();
    const cmd = cleanQuery.toUpperCase();

    if (cmd.startsWith("CREATE TABLE")) {
      const match = cleanQuery.match(/CREATE TABLE IF NOT EXISTS\s+(\w+)/i);
      return match ? { action: "INIT", target: match[1] } : null;
    }

    if (cmd.startsWith("INSERT INTO")) {
      const match = cleanQuery.match(/INSERT INTO\s+(\w+)\s*\(([^)]+)\)\s*VALUES/i);
      if (match) {
        const target = match[1];
        const cols = match[2].split(",").map(c => c.trim());
        return { action: "ADD", target, cols, vals: args };
      }
    }

    if (cmd.startsWith("SELECT")) {
      const match = cleanQuery.match(/SELECT\s+.*\s+FROM\s+(\w+)(?:\s+WHERE\s+(.*))?/i);
      if (match) {
        const target = match[1];
        let filter = null;
        if (match[2] && match[2].includes("id = ?")) {
          const searchId = args[0];
          filter = (row) => row.id == searchId;
        }
        return { action: "FETCH", target, filter };
      }
    }

    if (cmd.startsWith("UPDATE")) {
      const match = cleanQuery.match(/UPDATE\s+(\w+)\s+SET\s+(.*)\s+WHERE\s+(.*)/i);
      if (match) {
        const target = match[1];
        const rawSets = match[2];
        const cols = rawSets.split(",").map(s => s.split("=")[0].trim());
        const vals = args.slice(0, cols.length);
        
        let filter = null;
        if (match[3].includes("id = ?")) {
          const searchId = args[args.length - 1];
          filter = (row) => row.id == searchId;
        }
        return { action: "MODIFY", target, cols, vals, filter };
      }
    }

    if (cmd.startsWith("DELETE FROM")) {
      const match = cleanQuery.match(/DELETE FROM\s+(\w+)(?:\s+WHERE\s+(.*))?/i);
      if (match) {
        const target = match[1];
        let filter = null;
        if (match[2] && match[2].includes("id = ?")) {
          const searchId = args[0];
          filter = (row) => row.id == searchId;
        }
        return { action: "REMOVE", target, filter };
      }
    }

    return null;
  }
};

const createMockTransaction = () => {
  return (executor, onError, onSuccess) => {
    const txObject = {
      executeSql: (sql, params = [], cbSuccess, cbError) => {
        try {
          const intent = SqlInterpreter.analyze(sql, params);
          
          const result = { rows: { _array: [] }, rowsAffected: 0 };

          if (intent) {
            switch (intent.action) {
              case "INIT":
                mockEngine.ensureCollection(intent.target);
                break;
              case "ADD":
                const newId = mockEngine.addRecord(intent.target, intent.cols, intent.vals);
                result.rowsAffected = 1;
                result.insertId = newId;
                break;
              case "FETCH":
                result.rows._array = mockEngine.fetchRecords(intent.target, intent.filter);
                break;
              case "MODIFY":
                result.rowsAffected = mockEngine.modifyRecords(intent.target, intent.cols, intent.vals, intent.filter);
                break;
              case "REMOVE":
                result.rowsAffected = mockEngine.removeRecords(intent.target, intent.filter);
                break;
            }
          }

          if (cbSuccess) setTimeout(() => cbSuccess(txObject, result), 0);

        } catch (err) {
          if (cbError) setTimeout(() => cbError(txObject, err), 0);
        }
      }
    };

    try {
      executor(txObject);
      if (onSuccess) setTimeout(onSuccess, 0);
    } catch (err) {
      if (onError) onError(err);
    }
  };
};

class DatabaseManager {
  constructor(dbName) {
    this.dbName = dbName;
    this.instance = null;
    this.isNative = false;
    this.initialize();
  }

  initialize() {
    try {
      const nativeDB = SQLite.openDatabase(this.dbName);
      if (nativeDB && nativeDB._db && typeof nativeDB._db.exec === "function") {
        console.log(`[DatabaseManager] Connected to Native SQLite: ${this.dbName}`);
        this.instance = nativeDB;
        this.isNative = true;
        return;
      }
    } catch (e) {
      console.warn("[DatabaseManager] Native SQLite failed, switching to Memory Mode.");
    }

    console.log("[DatabaseManager] Running in Volatile Memory Mode");
    this.instance = { transaction: createMockTransaction() };
    this.isNative = false;
  }

  get connection() {
    return this.instance;
  }
}

const dbService = new DatabaseManager("trails_data.db");
export default dbService.connection;