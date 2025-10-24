# User Guide: Contracts & Gate Passes

## Quick Start Guide

This guide explains how to use the newly implemented **Contract Management** and **Gate Pass Management** modules.

---

## 📋 Contracts Module

### What is a Contract?

A contract is an agreement with a client to deliver specific items at agreed quantities and rates. The system tracks how much has been delivered vs. how much remains.

### Creating a Contract

1. Navigate to **Contracts** from the sidebar
2. Click **"Add Contract"** button (coming soon - will open modal)
3. Fill in the contract details:
   - Select a client from Client Master
   - Set start date (and optional end date)
   - Enter payment terms (e.g., "Net 30 days", "Advance payment")
   - Add items:
     - Select item from Item Master
     - System auto-fills the rate from Item Master
     - You can edit the rate if negotiated differently
     - Enter quantity
     - Add remarks (optional)
   - Review total contract amount
4. Save as "Draft" or mark as "Active"

### Contract Status Flow

- **Draft**: Contract is being prepared
- **Active**: Contract is confirmed and deliveries can begin
- **Completed**: All items have been fully delivered
- **Closed**: Contract manually closed (business decision)

### Viewing Contracts

- See all contracts in table format
- Search by contract ID, client name, or remarks
- Filter by status (Draft, Active, Completed, Closed)
- View stats: Total contracts, Active count, Completed count, Total value

### Key Information Displayed

- Contract ID (e.g., CT-20251024-001)
- Client name
- Start date
- Total contract amount
- Current status
- Delivered vs Remaining quantities (per item)

---

## 🚪 Gate Pass Module

### What is a Gate Pass?

A gate pass is a document that authorizes material movement in or out of the factory premises. It tracks:
- What items are moving
- How much quantity
- Who is the client/vendor
- Vehicle and driver details
- Whether it's linked to a contract

### Types of Gate Passes

1. **Material IN**: Items entering the factory
   - From vendors/suppliers
   - Returns from clients
   - New stock arrivals

2. **Material OUT**: Items leaving the factory
   - Deliveries to clients
   - Contract fulfillment
   - Transfers to other locations

### Creating a Gate Pass

#### Option A: Linked to a Contract (Delivery)

1. Navigate to **Gate Passes** from sidebar
2. Click **"Create Gate Pass"** button (coming soon - will open modal)
3. Select gate pass type: **OUT**
4. Link to an existing contract:
   - Select contract from dropdown
   - Only that contract's items will be available
   - Rates automatically loaded from contract
5. Add items and quantities:
   - System shows remaining quantity for each contract item
   - Cannot exceed remaining quantity
6. Enter additional details:
   - Vehicle number
   - Driver name
   - Purpose of material movement
   - Approved by (name of authorizing person)
7. Save as "Draft" or "Approved"

#### Option B: Standalone (No Contract)

1. Navigate to **Gate Passes**
2. Click **"Create Gate Pass"**
3. Select type: **IN** or **OUT**
4. Select client
5. Add items:
   - Select any item from Item Master
   - Rates auto-filled from Item Master
   - You can edit rates
   - Enter quantities
6. Enter vehicle, driver, purpose details
7. Save

### Gate Pass Status Flow

- **Draft**: Gate pass created but not yet approved
- **Approved**: Authorized and inventory updated
- **Completed**: Material movement completed
- **Rejected**: Not authorized (won't affect inventory)

### When a Gate Pass is Approved

**Automatic Actions:**
1. **Inventory Transaction** created
2. **Stock Quantity** updated:
   - IN: Adds to stock
   - OUT: Subtracts from stock
3. If linked to contract:
   - **Contract delivered quantity** updated
   - **Remaining quantity** recalculated
   - If all items delivered, contract status → **Completed**

### Viewing Gate Passes

- Filter by type: All / IN / OUT
- Search by gate pass ID, client, vehicle, or driver
- View stats: Total gate passes, IN count, OUT count, Pending approvals
- See contract number if linked

### Printing a Gate Pass

1. Click the **Print** icon in actions menu
2. System generates factory-style gate pass slip
3. Ready to print (includes company details, items, signatures)

---

## 📦 Inventory Dashboard

### What Does It Show?

Real-time view of all items' stock levels with alerts.

### Stock Status Indicators

- **Normal**: Stock is above reorder level ✅
- **Low Stock**: Stock is at or below reorder level ⚠️
- **Critical**: Stock is at or below minimum stock level 🔴
- **Out of Stock**: Zero stock 🚫

### Viewing Stock Levels

1. Navigate to **Inventory** from sidebar
2. See all items with:
   - Current stock quantity
   - Reorder level
   - Unit price
   - Total stock value
   - Stock status

### Filtering

- Search by item name
- Toggle "Low Stock Only" to see items needing reorder

### Stock Stats

- **Total Items**: Count of all items in inventory
- **Low Stock Alerts**: Items at or below reorder level
- **Out of Stock**: Items with zero quantity
- **Total Stock Value**: Sum of (quantity × price) for all items

---

## 🔄 Typical Workflows

### Workflow 1: Contract Delivery

```
1. Sales team creates CONTRACT with client
   ↓
2. Contract status → ACTIVE
   ↓
3. Production prepares items
   ↓
4. Create GATE PASS (OUT) linked to contract
   ↓
5. Gate pass APPROVED by supervisor
   ↓
6. System automatically:
   - Updates inventory (stock reduced)
   - Updates contract delivered quantity
   ↓
7. When all items delivered → Contract status → COMPLETED
```

### Workflow 2: Material Receipt (No Contract)

```
1. Vendor delivers material
   ↓
2. Create GATE PASS (IN) - standalone
   ↓
3. Gate pass APPROVED by stores manager
   ↓
4. System automatically:
   - Creates inventory transaction
   - Increases stock quantity
   ↓
5. Stock available for production/sale
```

### Workflow 3: Stock Monitoring

```
1. Check INVENTORY dashboard regularly
   ↓
2. See LOW STOCK alerts
   ↓
3. Place purchase orders for low stock items
   ↓
4. When material arrives → Create GATE PASS (IN)
   ↓
5. Stock replenished
```

---

## 🎯 Best Practices

### For Contracts

1. Always verify client details before creating contract
2. Double-check rates against price list
3. Keep contract status updated (Draft → Active when confirmed)
4. Add clear payment terms
5. Use remarks field for special conditions

### For Gate Passes

1. Always fill vehicle and driver details for security
2. For deliveries, always link to contract if one exists
3. Require proper approval before marking as "Approved"
4. Print gate pass for physical security checkpoint
5. Don't delete approved gate passes (data integrity)

### For Inventory

1. Monitor low stock alerts weekly
2. Set appropriate reorder levels for each item
3. Set minimum stock levels for critical items
4. Review stock valuations monthly
5. Investigate discrepancies immediately

---

## 🔐 Permissions & Security

- All modules require authentication
- Users can only see their own organization's data
- Approved gate passes cannot be deleted
- All actions are logged in Activity Log
- System maintains complete audit trail

---

## 📊 Reports & Exports

All pages support **Export** functionality:
- Contracts: Export to CSV/Excel
- Gate Passes: Export to CSV/Excel, Print individual passes
- Inventory: Export stock levels to CSV/Excel

---

## 🆘 Troubleshooting

### "Cannot delete gate pass"
- Approved gate passes cannot be deleted for audit purposes
- You can mark it as "Rejected" if created by mistake

### "Item quantity exceeds remaining contract quantity"
- You're trying to deliver more than the contract allows
- Check contract to see remaining quantity
- Update contract if client ordered additional quantity

### "Out of stock" warning when creating gate pass
- Check Inventory dashboard for current stock
- Create Gate Pass (IN) to receive stock first
- Or adjust delivery quantity

---

## 📞 Support

For questions or issues:
1. Check this guide first
2. Review the Activity Log for audit trail
3. Contact your system administrator
4. Refer to the technical documentation (CONTRACT_GATEPASS_IMPLEMENTATION.md)

---

**Happy Managing! 🚀**

