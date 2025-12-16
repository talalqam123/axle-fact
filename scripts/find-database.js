/**
 * Script to find the correct database and collection name
 * Run this in MongoDB shell
 */

// List all databases
print("Available databases:");
db.adminCommand("listDatabases").databases.forEach(function(db) {
  print("  - " + db.name);
});

// Try common database names
const commonNames = ["test", "axlefactory", "axle_erp", "erp", "production", "development"];

print("\nChecking common database names for gatepasses collection:");

for (let i = 0; i < commonNames.length; i++) {
  const dbName = commonNames[i];
  try {
    const db = db.getSiblingDB(dbName);
    const collections = db.getCollectionNames();
    
    if (collections.includes("gatepasses")) {
      print("\n✅ FOUND: Database '" + dbName + "' has 'gatepasses' collection");
      print("   Collections in this database: " + collections.join(", "));
      
      // Check indexes
      print("\n   Indexes in gatepasses collection:");
      db.gatepasses.getIndexes().forEach(function(index) {
        print("     - " + index.name + ": " + JSON.stringify(index.key));
      });
      
      // Check if gatePassNumber_1 exists
      const hasOldIndex = db.gatepasses.getIndexes().some(function(idx) {
        return idx.name === "gatePassNumber_1";
      });
      
      if (hasOldIndex) {
        print("\n   ⚠️  Found gatePassNumber_1 index - will need to drop it");
        print("   Run: db.gatepasses.dropIndex('gatePassNumber_1')");
      } else {
        print("\n   ✅ No gatePassNumber_1 index found");
      }
      
      break;
    }
  } catch (e) {
    // Database doesn't exist or no access
  }
}

print("\nDone!");

