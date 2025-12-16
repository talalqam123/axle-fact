/**
 * MongoDB shell script to fix GatePass indexes
 * Run this in MongoDB shell or MongoDB Compass
 * 
 * Usage:
 *   mongosh "your-connection-string" < fix-gatepass-indexes.mongodb.js
 *   OR
 *   Copy and paste into MongoDB Compass shell
 */

// Connect to your database (replace 'test' with your database name)
db = db.getSiblingDB('test'); // Change 'test' to your actual database name

print("Current indexes before cleanup:");
db.gatepasses.getIndexes().forEach(function(index) {
  print("  - " + index.name + ": " + JSON.stringify(index.key));
});

// Drop old gatePassNumber index if it exists
try {
  db.gatepasses.dropIndex("gatePassNumber_1");
  print("✅ Dropped gatePassNumber_1 index");
} catch (e) {
  if (e.code === 27 || e.codeName === "IndexNotFound") {
    print("ℹ️  gatePassNumber_1 index not found (already removed)");
  } else {
    print("⚠️  Error dropping gatePassNumber_1: " + e.message);
  }
}

// Drop any other gatePassNumber related indexes
db.gatepasses.getIndexes().forEach(function(index) {
  if (index.name.includes("gatePassNumber") && index.name !== "gatePassNumber_1") {
    try {
      db.gatepasses.dropIndex(index.name);
      print("✅ Dropped index: " + index.name);
    } catch (e) {
      print("⚠️  Could not drop index " + index.name + ": " + e.message);
    }
  }
});

print("\n✅ Index cleanup completed!");
print("\nUpdated indexes:");
db.gatepasses.getIndexes().forEach(function(index) {
  print("  - " + index.name + ": " + JSON.stringify(index.key));
});

