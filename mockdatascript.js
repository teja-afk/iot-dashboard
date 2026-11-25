// Mock Data Generator Script
// Document count: 500

const { faker } = require("@faker-js/faker");

// Database and collection configuration - edit these to target a different location
const DB_NAME = "iot-dashboard";
const COLL_NAME = "stations";

// Connect to database
use(DB_NAME);

// Document generation function
function generateDocument() {
  return {
    _id: new ObjectId(),
    access: faker.number.int(),
    activeStatus: faker.number.int(),
    average_rating: faker.number.float(),
    cust_id: faker.number.int(),
    dealer_ro_mobile_no: faker.phone.number(),
    dealer_ro_name: faker.person.fullName(),
    details: faker.lorem.sentence(),
    divisional_office: faker.location.city(),
    email: faker.internet.email(),
    email_engg: faker.internet.email(),
    email_sales_officer: faker.internet.email(),
    geo_latitude: faker.location.latitude(),
    geo_longitude: faker.location.longitude(),
    geo_type: faker.number.int(),
    id: faker.string.alphanumeric(),
    location: faker.location.city(),
    no_of_reviews: faker.number.int(),
    pincode: faker.location.zipCode(),
    ro_mgr_mobile_no: faker.phone.number(),
    ro_mgr_name: faker.person.fullName(),
    sales_area: faker.location.state(),
    sap_cust_code: faker.string.alphanumeric(),
    state_office: faker.location.state(),
    updated_by: faker.person.fullName(),
    updated_on: faker.date.recent()
  };
}

const BATCH_SIZE = 1000; // Number of documents to insert per batch
const TOTAL_DOCUMENTS = 500;
const numBatches = Math.ceil(
  TOTAL_DOCUMENTS / BATCH_SIZE
);

console.log(
  `Starting mock data generation for ${DB_NAME}.${COLL_NAME}`
);
console.log(
  `Total documents to generate: ${TOTAL_DOCUMENTS} documents`
);
console.log(
  `Batch size: ${BATCH_SIZE} documents per batch`
);

const startTime = new Date();

for (
  let batchStart = 0;
  batchStart < TOTAL_DOCUMENTS;
  batchStart += BATCH_SIZE
) {
  const batchEnd = Math.min(
    batchStart + BATCH_SIZE,
    TOTAL_DOCUMENTS
  );
  const batchSize = batchEnd - batchStart;

  console.log(
    `Generating batch ${
      Math.floor(batchStart / BATCH_SIZE) + 1
    } of ${numBatches} (${batchSize} documents)...`
  );

  // Generate documents for this batch
  const batchDocuments = [];
  for (let i = 0; i < batchSize; i++) {
    batchDocuments.push(generateDocument());
  }

  // Insert the batch
  db.getCollection(COLL_NAME).insertMany(
    batchDocuments
  );

  console.log(`Batch inserted successfully.`);
}

const endTime = new Date();
const duration = (
  (endTime - startTime) /
  1000
).toFixed(2);

console.log(
  `\n=== Mock Data Generation Complete ===`
);
console.log(`Total time: ${duration} seconds`);
console.log(
  `Collection: ${DB_NAME}.${COLL_NAME}`
);
