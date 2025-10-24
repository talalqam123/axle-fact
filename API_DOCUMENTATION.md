# API Documentation: Contracts & Gate Passes

## Base URL

```
http://your-domain.com/api
```

All endpoints require authentication via session cookies.

---

## 🔒 Authentication

All API routes check for a valid session. Include session cookie in requests.

**Session Check:**
```javascript
const session = await getSession()
if (!session) {
  return { error: "Unauthorized", status: 401 }
}
```

---

## 📝 Contracts API

### List Contracts

**Endpoint:** `GET /api/contracts`

**Query Parameters:**
- `search` (string, optional): Search in contractId, clientName, remarks
- `page` (number, optional, default: 1): Page number
- `limit` (number, optional, default: 50): Items per page
- `status` (string, optional): Filter by status (Draft, Active, Completed, Closed)
- `clientId` (string, optional): Filter by client ID

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "contractId": "CT-20251024-001",
      "clientId": "507f1f77bcf86cd799439012",
      "clientName": "ABC Manufacturing",
      "startDate": "2025-10-24T00:00:00.000Z",
      "endDate": "2025-12-31T00:00:00.000Z",
      "paymentTerms": "Net 30 days",
      "status": "Active",
      "items": [
        {
          "itemId": "507f1f77bcf86cd799439013",
          "itemName": "Steel Rods",
          "quantity": 1000,
          "rate": 25.50,
          "unit": "kg",
          "deliveredQty": 250,
          "remainingQty": 750
        }
      ],
      "totalAmount": 25500,
      "remarks": "Urgent delivery required",
      "userId": "507f1f77bcf86cd799439014",
      "createdBy": "John Doe",
      "createdAt": "2025-10-24T10:30:00.000Z",
      "updatedAt": "2025-10-24T10:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 150,
    "pages": 3
  }
}
```

---

### Create Contract

**Endpoint:** `POST /api/contracts`

**Request Body:**
```json
{
  "clientId": "507f1f77bcf86cd799439012",
  "clientName": "ABC Manufacturing",
  "startDate": "2025-10-24",
  "endDate": "2025-12-31",
  "paymentTerms": "Net 30 days",
  "items": [
    {
      "itemId": "507f1f77bcf86cd799439013",
      "itemName": "Steel Rods",
      "quantity": 1000,
      "rate": 25.50,
      "unit": "kg"
    }
  ],
  "remarks": "Urgent delivery required",
  "status": "Active"
}
```

**Required Fields:**
- `clientId`, `clientName`, `startDate`, `paymentTerms`, `items[]`

**Response:**
```json
{
  "success": true,
  "data": { /* Contract object */ },
  "message": "Contract created successfully"
}
```

**Auto-Generated:**
- `contractId`: Generated in format CT-YYYYMMDD-NNN
- `totalAmount`: Calculated from items (quantity × rate)
- `deliveredQty`: Set to 0 for all items
- `remainingQty`: Set to quantity for all items

---

### Get Single Contract

**Endpoint:** `GET /api/contracts/:id`

**Response:**
```json
{
  "success": true,
  "data": { /* Contract object */ }
}
```

---

### Update Contract

**Endpoint:** `PUT /api/contracts/:id`

**Request Body:** (same as create, all fields optional)
```json
{
  "status": "Completed",
  "remarks": "Updated remarks"
}
```

**Response:**
```json
{
  "success": true,
  "data": { /* Updated contract object */ },
  "message": "Contract updated successfully"
}
```

**Notes:**
- Preserves `deliveredQty` when updating items
- Recalculates `remainingQty` based on new quantity

---

### Delete Contract

**Endpoint:** `DELETE /api/contracts/:id`

**Response:**
```json
{
  "success": true,
  "message": "Contract deleted successfully"
}
```

---

## 🚪 Gate Passes API

### List Gate Passes

**Endpoint:** `GET /api/gatepasses`

**Query Parameters:**
- `search` (string, optional): Search in gatePassId, clientName, vehicleNo, driverName
- `page` (number, optional, default: 1): Page number
- `limit` (number, optional, default: 50): Items per page
- `type` (string, optional): Filter by type (IN, OUT)
- `status` (string, optional): Filter by status (Draft, Approved, Completed, Rejected)
- `clientId` (string, optional): Filter by client ID
- `contractId` (string, optional): Filter by contract ID

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439020",
      "gatePassId": "GP-20251024-001",
      "type": "OUT",
      "date": "2025-10-24T00:00:00.000Z",
      "clientId": "507f1f77bcf86cd799439012",
      "clientName": "ABC Manufacturing",
      "contractId": "507f1f77bcf86cd799439011",
      "contractNumber": "CT-20251024-001",
      "items": [
        {
          "itemId": "507f1f77bcf86cd799439013",
          "itemName": "Steel Rods",
          "quantity": 250,
          "rate": 25.50,
          "unit": "kg"
        }
      ],
      "vehicleNo": "MH-12-AB-1234",
      "driverName": "Ramesh Kumar",
      "purpose": "Delivery to client factory",
      "approvedBy": "Supervisor Name",
      "status": "Approved",
      "remarks": "Handle with care",
      "userId": "507f1f77bcf86cd799439014",
      "createdBy": "John Doe",
      "createdAt": "2025-10-24T14:30:00.000Z",
      "updatedAt": "2025-10-24T14:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 200,
    "pages": 4
  }
}
```

---

### Create Gate Pass

**Endpoint:** `POST /api/gatepasses`

**Request Body:**
```json
{
  "type": "OUT",
  "date": "2025-10-24",
  "clientId": "507f1f77bcf86cd799439012",
  "clientName": "ABC Manufacturing",
  "contractId": "507f1f77bcf86cd799439011",
  "items": [
    {
      "itemId": "507f1f77bcf86cd799439013",
      "itemName": "Steel Rods",
      "quantity": 250,
      "rate": 25.50,
      "unit": "kg"
    }
  ],
  "vehicleNo": "MH-12-AB-1234",
  "driverName": "Ramesh Kumar",
  "purpose": "Delivery to client factory",
  "approvedBy": "Supervisor Name",
  "status": "Approved",
  "remarks": "Handle with care"
}
```

**Required Fields:**
- `type`, `clientId`, `clientName`, `items[]`, `purpose`

**Optional Fields:**
- `contractId`, `vehicleNo`, `driverName`, `approvedBy`, `remarks`, `status`

**Response:**
```json
{
  "success": true,
  "data": { /* Gate pass object */ },
  "message": "Gate pass created successfully"
}
```

**Auto-Generated:**
- `gatePassId`: Generated in format GP-YYYYMMDD-NNN

**Automatic Actions (if status = "Approved"):**
1. Creates inventory transaction
2. Updates item stock quantity (IN adds, OUT subtracts)
3. If contractId provided and type = OUT:
   - Updates contract item `deliveredQty`
   - Updates contract item `remainingQty`
   - Checks if all items delivered → marks contract as "Completed"

**Transaction Safety:**
- Uses MongoDB transactions
- Rolls back on error

---

### Get Single Gate Pass

**Endpoint:** `GET /api/gatepasses/:id`

**Response:**
```json
{
  "success": true,
  "data": { /* Gate pass object */ }
}
```

---

### Update Gate Pass

**Endpoint:** `PUT /api/gatepasses/:id`

**Request Body:** (same as create, all fields optional)
```json
{
  "status": "Approved",
  "approvedBy": "Manager Name"
}
```

**Response:**
```json
{
  "success": true,
  "data": { /* Updated gate pass object */ },
  "message": "Gate pass updated successfully"
}
```

**Notes:**
- If status changes from non-Approved to Approved, triggers inventory updates
- Uses MongoDB transactions

---

### Delete Gate Pass

**Endpoint:** `DELETE /api/gatepasses/:id`

**Response:**
```json
{
  "success": true,
  "message": "Gate pass deleted successfully"
}
```

**Restrictions:**
- Cannot delete if status is "Approved" (returns 400 error)
- Reason: Approved gate passes have updated inventory

---

### Get Printable Gate Pass

**Endpoint:** `GET /api/gatepasses/:id/print`

**Response:**
```json
{
  "success": true,
  "data": {
    /* All gate pass fields */
    "totalQuantity": 250,
    "totalAmount": 6375,
    "printDate": "2025-10-24T15:00:00.000Z",
    "companyName": "AxleFactory ERP",
    "companyAddress": "Manufacturing Unit, Industrial Area",
    "companyPhone": "+1-234-567-8900"
  }
}
```

**Use Case:**
- Generate printable gate pass slip
- Frontend can render this as PDF or print view

---

## 📦 Inventory API

### Get Inventory Movements

**Endpoint:** `GET /api/inventory`

**Query Parameters:**
- `page` (number, optional, default: 1): Page number
- `limit` (number, optional, default: 50): Items per page
- `itemId` (string, optional): Filter by item ID
- `transactionType` (string, optional): Filter by type (IN, OUT)
- `startDate` (string, optional): Filter from date (ISO format)
- `endDate` (string, optional): Filter to date (ISO format)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439030",
      "itemId": {
        "_id": "507f1f77bcf86cd799439013",
        "name": "Steel Rods",
        "unit": "kg"
      },
      "transactionType": "OUT",
      "quantity": 250,
      "balance": 750,
      "reference": "GP-20251024-001",
      "referenceType": "gatepass",
      "remarks": "OUT - ABC Manufacturing",
      "date": "2025-10-24T14:30:00.000Z",
      "userId": "507f1f77bcf86cd799439014",
      "createdAt": "2025-10-24T14:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 500,
    "pages": 10
  }
}
```

**Notes:**
- Sorted by date descending (most recent first)
- `itemId` is populated with item name and unit

---

### Get Stock Levels

**Endpoint:** `GET /api/inventory/stock-levels`

**Query Parameters:**
- `category` (string, optional): Filter by item category
- `lowStockOnly` (boolean, optional): Show only items at or below reorder level

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "name": "Steel Rods",
      "category": "Hardware",
      "unit": "kg",
      "stockQuantity": 750,
      "reorderLevel": 500,
      "minStockLevel": 200,
      "price": 25.50,
      "status": "Active",
      "stockStatus": "Normal"
    },
    {
      "_id": "507f1f77bcf86cd799439014",
      "name": "Aluminum Sheets",
      "category": "Hardware",
      "unit": "pieces",
      "stockQuantity": 150,
      "reorderLevel": 200,
      "minStockLevel": 50,
      "price": 120.00,
      "status": "Active",
      "stockStatus": "Low Stock"
    }
  ],
  "stats": {
    "totalItems": 50,
    "lowStockItems": 5,
    "outOfStockItems": 2,
    "totalStockValue": 125000
  }
}
```

**Stock Status Values:**
- `"Normal"`: stockQuantity > reorderLevel
- `"Low Stock"`: stockQuantity ≤ reorderLevel
- `"Critical"`: stockQuantity ≤ minStockLevel
- `"Out of Stock"`: stockQuantity = 0

---

## ❌ Error Responses

All endpoints return errors in this format:

```json
{
  "success": false,
  "error": "Error message here"
}
```

**Common HTTP Status Codes:**
- `400`: Bad Request (missing required fields, validation errors)
- `401`: Unauthorized (no valid session)
- `404`: Not Found (resource doesn't exist)
- `500`: Internal Server Error

---

## 🔧 Testing with cURL

### Create Contract Example

```bash
curl -X POST http://localhost:3000/api/contracts \
  -H "Content-Type: application/json" \
  -H "Cookie: session=your-session-cookie" \
  -d '{
    "clientId": "507f1f77bcf86cd799439012",
    "clientName": "ABC Manufacturing",
    "startDate": "2025-10-24",
    "paymentTerms": "Net 30 days",
    "items": [{
      "itemId": "507f1f77bcf86cd799439013",
      "itemName": "Steel Rods",
      "quantity": 1000,
      "rate": 25.50,
      "unit": "kg"
    }],
    "status": "Active"
  }'
```

### Create Gate Pass Example

```bash
curl -X POST http://localhost:3000/api/gatepasses \
  -H "Content-Type: application/json" \
  -H "Cookie: session=your-session-cookie" \
  -d '{
    "type": "OUT",
    "clientId": "507f1f77bcf86cd799439012",
    "clientName": "ABC Manufacturing",
    "contractId": "507f1f77bcf86cd799439011",
    "items": [{
      "itemId": "507f1f77bcf86cd799439013",
      "itemName": "Steel Rods",
      "quantity": 250,
      "rate": 25.50,
      "unit": "kg"
    }],
    "vehicleNo": "MH-12-AB-1234",
    "purpose": "Delivery",
    "status": "Approved"
  }'
```

---

## 📚 Integration Examples

### JavaScript/TypeScript

```typescript
// Create Contract
async function createContract(contractData) {
  const response = await fetch('/api/contracts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(contractData),
  })
  
  const data = await response.json()
  
  if (data.success) {
    console.log('Contract created:', data.data.contractId)
  } else {
    console.error('Error:', data.error)
  }
}

// Approve Gate Pass
async function approveGatePass(gatePassId) {
  const response = await fetch(`/api/gatepasses/${gatePassId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      status: 'Approved',
      approvedBy: 'Supervisor Name',
    }),
  })
  
  const data = await response.json()
  return data
}

// Get Stock Levels
async function getLowStock() {
  const response = await fetch('/api/inventory/stock-levels?lowStockOnly=true')
  const data = await response.json()
  
  if (data.success) {
    console.log('Low stock items:', data.data.length)
    console.log('Stats:', data.stats)
  }
}
```

---

## 🔐 Security Notes

1. **Session Required**: All endpoints require valid session
2. **User Isolation**: Users can only access their own data (userId filter)
3. **Input Validation**: All inputs are validated server-side
4. **Transaction Safety**: Critical operations use MongoDB transactions
5. **Audit Trail**: All actions logged in Activity model

---

## 📞 Support

For API issues or questions:
- Check error messages in response
- Review validation requirements
- Ensure session is valid
- Check MongoDB connection

---

**API Version**: 1.0.0  
**Last Updated**: October 24, 2025

