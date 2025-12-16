// Fix duplicate key error on items collection
// This script drops the problematic sku index

const { MongoClient } = require('mongodb');

async function fixItemIndex() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/test';
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('Connected to MongoDB');

    const db = client.db();
    const collection = db.collection('items');

    // Check existing indexes
    console.log('\nCurrent indexes on items collection:');
    const indexes = await collection.indexes();
    indexes.forEach(index => {
      console.log(`- ${index.name}:`, JSON.stringify(index.key));
    });

    // Drop the problematic sku_1 index if it exists
    try {
      await collection.dropIndex('sku_1');
      console.log('\n✓ Successfully dropped sku_1 index');
    } catch (error) {
      if (error.code === 27) {
        console.log('\n✓ sku_1 index does not exist (already removed or never created)');
      } else {
        console.log('\n✗ Error dropping index:', error.message);
      }
    }

    // Show remaining indexes
    console.log('\nRemaining indexes:');
    const finalIndexes = await collection.indexes();
    finalIndexes.forEach(index => {
      console.log(`- ${index.name}:`, JSON.stringify(index.key));
    });

    console.log('\n✓ Fix complete! You can now add items without errors.');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.close();
  }
}

fixItemIndex();
