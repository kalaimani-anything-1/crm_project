//seed.ts
import { storage } from "./storage";
import { hashPassword } from "./auth";

async function seed() {
  console.log("🌱 Starting database seed...");

  try {
    // Create demo users for each role
    console.log("Creating demo users...");
    
    const users = await Promise.all([
      storage.createUser({
        email: "admin@mmxtrading.com",
        password: await hashPassword("admin123"),
        name: "Admin User",
        role: "Admin",
      }),
      storage.createUser({
        email: "director@mmxtrading.com",
        password: await hashPassword("director123"),
        name: "Director Manager",
        role: "Director",
      }),
      storage.createUser({
        email: "sales@mmxtrading.com",
        password: await hashPassword("sales123"),
        name: "John Doe",
        role: "Sales",
      }),
      storage.createUser({
        email: "procurement@mmxtrading.com",
        password: await hashPassword("procurement123"),
        name: "Mike Chen",
        role: "Procurement",
      }),
      storage.createUser({
        email: "docs@mmxtrading.com",
        password: await hashPassword("docs123"),
        name: "Sarah Williams",
        role: "DocsTeam",
      }),
      storage.createUser({
        email: "finance@mmxtrading.com",
        password: await hashPassword("finance123"),
        name: "David Brown",
        role: "Finance",
      }),
      storage.createUser({
        email: "readonly@mmxtrading.com",
        password: await hashPassword("readonly123"),
        name: "Guest User",
        role: "ReadOnly",
      }),
    ]);

    const [admin, director, sales, procurement, docs, finance, readonly] = users;
    console.log("✅ Created 7 demo users");

    // Create 10 demo orders across different statuses
    console.log("Creating demo orders...");
    
    const orders = await Promise.all([
      storage.createOrder({
        orderId: "ORD-2501-0001",
        clientName: "ABC Importers Ltd",
        clientEmail: "contact@abcimporters.com",
        clientPhone: "+1 555-0123",
        billingAddress: "123 Trade Street, New York, NY 10001",
        shippingAddress: "456 Warehouse Ave, Newark, NJ 07102",
        currentStage: "Sales",
        status: "QuotationSent",
        salesOwnerId: sales.id,
        procurementOwnerId: procurement.id,
        docsOwnerId: docs.id,
        financeOwnerId: finance.id,
        valueEstimate: 45000,
        dueDate: new Date("2025-02-15"),
        notes: "Client requesting organic certification. Priority shipment required.",
      }),
      storage.createOrder({
        orderId: "ORD-2501-0002",
        clientName: "Global Trade Co",
        clientEmail: "orders@globaltrade.co",
        clientPhone: "+1 555-0124",
        billingAddress: "789 Commerce Blvd, Los Angeles, CA 90001",
        shippingAddress: "321 Logistics Dr, Long Beach, CA 90802",
        currentStage: "Procurement",
        status: "POReceived",
        salesOwnerId: sales.id,
        procurementOwnerId: procurement.id,
        docsOwnerId: docs.id,
        financeOwnerId: finance.id,
        valueEstimate: 78500,
        dueDate: new Date("2025-02-20"),
        notes: "Repeat customer. Standard terms apply.",
      }),
      storage.createOrder({
        orderId: "ORD-2501-0003",
        clientName: "Euro Exports GmbH",
        clientEmail: "export@euroexports.de",
        clientPhone: "+49 30 12345678",
        billingAddress: "Hauptstrasse 45, 10115 Berlin, Germany",
        shippingAddress: "Hafenweg 23, 20095 Hamburg, Germany",
        currentStage: "ExportDocs",
        status: "DocsInProgress",
        salesOwnerId: sales.id,
        procurementOwnerId: procurement.id,
        docsOwnerId: docs.id,
        financeOwnerId: finance.id,
        valueEstimate: 120000,
        dueDate: new Date("2025-03-01"),
        notes: "EU regulations compliance required.",
      }),
      storage.createOrder({
        orderId: "ORD-2501-0004",
        clientName: "Pacific Traders",
        clientEmail: "admin@pacifictraders.com.au",
        clientPhone: "+61 2 9876 5432",
        billingAddress: "15 Harbor Rd, Sydney NSW 2000, Australia",
        shippingAddress: "88 Port View Ave, Melbourne VIC 3000, Australia",
        currentStage: "Finance",
        status: "PaymentPending",
        salesOwnerId: sales.id,
        procurementOwnerId: procurement.id,
        docsOwnerId: docs.id,
        financeOwnerId: finance.id,
        valueEstimate: 95000,
        dueDate: new Date("2025-02-25"),
        notes: "Awaiting LC confirmation from buyer's bank.",
      }),
      storage.createOrder({
        orderId: "ORD-2501-0005",
        clientName: "Asia Imports Inc",
        clientEmail: "purchasing@asiaimports.sg",
        clientPhone: "+65 6789 1234",
        billingAddress: "50 Raffles Place, Singapore 048623",
        shippingAddress: "100 Changi South Street, Singapore 486134",
        currentStage: "ExportDocs",
        status: "Shipped",
        salesOwnerId: sales.id,
        procurementOwnerId: procurement.id,
        docsOwnerId: docs.id,
        financeOwnerId: finance.id,
        valueEstimate: 156000,
        dueDate: new Date("2025-02-18"),
        notes: "Shipment departed. ETA Singapore: 5 days.",
      }),
      storage.createOrder({
        orderId: "ORD-2412-0089",
        clientName: "Nordic Supply AB",
        clientEmail: "orders@nordicsupply.se",
        clientPhone: "+46 8 123 456",
        billingAddress: "Kungsgatan 12, 111 43 Stockholm, Sweden",
        shippingAddress: "Hamnvägen 5, 411 06 Göteborg, Sweden",
        currentStage: "Finance",
        status: "Completed",
        salesOwnerId: sales.id,
        procurementOwnerId: procurement.id,
        docsOwnerId: docs.id,
        financeOwnerId: finance.id,
        valueEstimate: 67000,
        dueDate: new Date("2025-01-30"),
        notes: "Order completed successfully.",
      }),
      storage.createOrder({
        orderId: "ORD-2501-0006",
        clientName: "Middle East Trading",
        clientEmail: "info@metrading.ae",
        clientPhone: "+971 4 567 8910",
        billingAddress: "Sheikh Zayed Road, Dubai, UAE",
        shippingAddress: "Jebel Ali Free Zone, Dubai, UAE",
        currentStage: "Sales",
        status: "Enquiry",
        salesOwnerId: sales.id,
        procurementOwnerId: procurement.id,
        docsOwnerId: docs.id,
        financeOwnerId: finance.id,
        valueEstimate: 89000,
        dueDate: new Date("2025-03-10"),
        notes: "Initial enquiry for bulk order.",
      }),
      storage.createOrder({
        orderId: "ORD-2501-0007",
        clientName: "UK Distributors Ltd",
        clientEmail: "procurement@ukdist.co.uk",
        clientPhone: "+44 20 7946 0958",
        billingAddress: "25 Victoria Street, London SW1H 0EX, UK",
        shippingAddress: "Port of Felixstowe, IP11 3SY, UK",
        currentStage: "Procurement",
        status: "CostingApproved",
        salesOwnerId: sales.id,
        procurementOwnerId: procurement.id,
        docsOwnerId: docs.id,
        financeOwnerId: finance.id,
        valueEstimate: 72000,
        dueDate: new Date("2025-02-28"),
        notes: "Costing approved by management.",
      }),
      storage.createOrder({
        orderId: "ORD-2501-0008",
        clientName: "Canadian Wholesale Corp",
        clientEmail: "orders@canwholesale.ca",
        clientPhone: "+1 416 555 7890",
        billingAddress: "100 King Street W, Toronto ON M5X 1B1, Canada",
        shippingAddress: "500 Port Road, Vancouver BC V6B 4S6, Canada",
        currentStage: "Sales",
        status: "OnHold",
        salesOwnerId: sales.id,
        procurementOwnerId: procurement.id,
        docsOwnerId: docs.id,
        financeOwnerId: finance.id,
        valueEstimate: 0,
        dueDate: new Date("2025-03-15"),
        notes: "On hold pending client confirmation.",
      }),
      storage.createOrder({
        orderId: "ORD-2501-0009",
        clientName: "South American Partners",
        clientEmail: "export@sapartners.br",
        clientPhone: "+55 11 3456 7890",
        billingAddress: "Av Paulista 1000, São Paulo, Brazil",
        shippingAddress: "Porto de Santos, Santos SP, Brazil",
        currentStage: "ExportDocs",
        status: "DocsInProgress",
        salesOwnerId: sales.id,
        procurementOwnerId: procurement.id,
        docsOwnerId: docs.id,
        financeOwnerId: finance.id,
        valueEstimate: 134000,
        dueDate: new Date("2025-03-05"),
        notes: "Additional certifications required for Brazilian customs.",
      }),
    ]);

    console.log("✅ Created 10 demo orders");

    // Create 20 demo documents with various statuses and versions
    console.log("Creating demo documents...");
    
    const documents = [];
    
    // Order 1 documents (ORD-2501-0001)
    documents.push(
      await storage.createDocument({
        documentId: "DOC-00001",
        orderId: orders[0].id,
        stage: "Sales",
        docType: "Quotation",
        status: "Approved",
        ownerId: sales.id,
        approverRole: "Director",
        approverUserId: director.id,
        version: 2,
        logicalFilename: "Quotation_v2.pdf",
        files: [] as any,
        auditLog: [
          { action: "Created", byUserId: sales.id, byUserName: "John Doe", at: new Date("2025-01-08T09:00:00Z").toISOString() },
          { action: "Approved", byUserId: director.id, byUserName: "Director Manager", at: new Date("2025-01-10T14:30:00Z").toISOString() },
        ] as any,
      }),
      await storage.createDocument({
        documentId: "DOC-00002",
        orderId: orders[0].id,
        stage: "Sales",
        docType: "Costing Sheet",
        status: "Approved",
        ownerId: sales.id,
        approverRole: "Director",
        approverUserId: director.id,
        version: 1,
        logicalFilename: "Costing_Sheet.xlsx",
        files: [] as any,
        auditLog: [
          { action: "Created", byUserId: sales.id, byUserName: "John Doe", at: new Date("2025-01-09T10:00:00Z").toISOString() },
          { action: "Approved", byUserId: director.id, byUserName: "Director Manager", at: new Date("2025-01-10T15:00:00Z").toISOString() },
        ] as any,
      })
    );

    // Order 2 documents (ORD-2501-0002)
    documents.push(
      await storage.createDocument({
        documentId: "DOC-00003",
        orderId: orders[1].id,
        stage: "Procurement",
        docType: "Vendor Quote",
        status: "Approved",
        ownerId: procurement.id,
        approverRole: "Director",
        approverUserId: director.id,
        version: 1,
        logicalFilename: "Vendor_Quote_Supplier_A.pdf",
        files: [] as any,
        auditLog: [
          { action: "Created", byUserId: procurement.id, byUserName: "Mike Chen", at: new Date("2025-01-11T09:00:00Z").toISOString() },
        ] as any,
      }),
      await storage.createDocument({
        documentId: "DOC-00004",
        orderId: orders[1].id,
        stage: "Procurement",
        docType: "Comparison Sheet",
        status: "UnderReview",
        ownerId: procurement.id,
        approverRole: "Director",
        approverUserId: director.id,
        version: 1,
        logicalFilename: "Vendor_Comparison.xlsx",
        files: [] as any,
        auditLog: [
          { action: "Created", byUserId: procurement.id, byUserName: "Mike Chen", at: new Date("2025-01-12T11:00:00Z").toISOString() },
          { action: "Submitted", byUserId: procurement.id, byUserName: "Mike Chen", at: new Date("2025-01-12T14:00:00Z").toISOString() },
        ] as any,
      })
    );

    // Order 3 documents (ORD-2501-0003)
    documents.push(
      await storage.createDocument({
        documentId: "DOC-00005",
        orderId: orders[2].id,
        stage: "ExportDocs",
        docType: "Proforma Invoice",
        status: "UnderReview",
        ownerId: docs.id,
        approverRole: "Finance",
        approverUserId: finance.id,
        version: 1,
        logicalFilename: "PI_ORD-2501-0003.pdf",
        files: [] as any,
        auditLog: [
          { action: "Created", byUserId: docs.id, byUserName: "Sarah Williams", at: new Date("2025-01-12T10:30:00Z").toISOString() },
          { action: "Submitted", byUserId: docs.id, byUserName: "Sarah Williams", at: new Date("2025-01-12T16:00:00Z").toISOString() },
        ] as any,
      }),
      await storage.createDocument({
        documentId: "DOC-00006",
        orderId: orders[2].id,
        stage: "ExportDocs",
        docType: "BL Draft",
        status: "UnderReview",
        ownerId: docs.id,
        approverRole: "Director",
        approverUserId: director.id,
        version: 2,
        logicalFilename: "BL_Draft_v2.pdf",
        files: [] as any,
        auditLog: [
          { action: "Created", byUserId: docs.id, byUserName: "Sarah Williams", at: new Date("2025-01-11T09:00:00Z").toISOString() },
          { action: "ChangesRequested", byUserId: director.id, byUserName: "Director Manager", at: new Date("2025-01-11T15:00:00Z").toISOString(), notes: "Update vessel name" },
          { action: "New Version", byUserId: docs.id, byUserName: "Sarah Williams", at: new Date("2025-01-12T09:00:00Z").toISOString() },
          { action: "Submitted", byUserId: docs.id, byUserName: "Sarah Williams", at: new Date("2025-01-12T11:00:00Z").toISOString() },
        ] as any,
      }),
      await storage.createDocument({
        documentId: "DOC-00007",
        orderId: orders[2].id,
        stage: "ExportDocs",
        docType: "FSSAI Certificate",
        status: "Draft",
        ownerId: docs.id,
        approverRole: "Admin",
        approverUserId: admin.id,
        version: 1,
        logicalFilename: "FSSAI_Cert.pdf",
        files: [] as any,
        auditLog: [
          { action: "Created", byUserId: docs.id, byUserName: "Sarah Williams", at: new Date("2025-01-13T10:00:00Z").toISOString() },
        ] as any,
      })
    );

    // Order 4 documents (ORD-2501-0004)
    documents.push(
      await storage.createDocument({
        documentId: "DOC-00008",
        orderId: orders[3].id,
        stage: "Finance",
        docType: "Commercial Invoice",
        status: "Approved",
        ownerId: finance.id,
        approverRole: "Director",
        approverUserId: director.id,
        version: 1,
        logicalFilename: "Commercial_Invoice.pdf",
        files: [] as any,
        auditLog: [
          { action: "Created", byUserId: finance.id, byUserName: "David Brown", at: new Date("2025-01-10T09:00:00Z").toISOString() },
          { action: "Approved", byUserId: director.id, byUserName: "Director Manager", at: new Date("2025-01-10T14:00:00Z").toISOString() },
        ] as any,
      }),
      await storage.createDocument({
        documentId: "DOC-00009",
        orderId: orders[3].id,
        stage: "ExportDocs",
        docType: "Packing List",
        status: "Approved",
        ownerId: docs.id,
        approverRole: "Director",
        approverUserId: director.id,
        version: 1,
        logicalFilename: "Packing_List.pdf",
        files: [] as any,
        auditLog: [
          { action: "Created", byUserId: docs.id, byUserName: "Sarah Williams", at: new Date("2025-01-10T10:00:00Z").toISOString() },
          { action: "Approved", byUserId: director.id, byUserName: "Director Manager", at: new Date("2025-01-10T15:30:00Z").toISOString() },
        ] as any,
      })
    );

    // Order 5 documents (ORD-2501-0005)
    documents.push(
      await storage.createDocument({
        documentId: "DOC-00010",
        orderId: orders[4].id,
        stage: "ExportDocs",
        docType: "BL Final",
        status: "Approved",
        ownerId: docs.id,
        approverRole: "Director",
        approverUserId: director.id,
        version: 1,
        logicalFilename: "BL_Final.pdf",
        files: [] as any,
        auditLog: [
          { action: "Created", byUserId: docs.id, byUserName: "Sarah Williams", at: new Date("2025-01-14T09:00:00Z").toISOString() },
          { action: "Approved", byUserId: director.id, byUserName: "Director Manager", at: new Date("2025-01-14T14:00:00Z").toISOString() },
        ] as any,
      }),
      await storage.createDocument({
        documentId: "DOC-00011",
        orderId: orders[4].id,
        stage: "ExportDocs",
        docType: "APEDA Certificate",
        status: "Approved",
        ownerId: docs.id,
        approverRole: "Admin",
        approverUserId: admin.id,
        version: 1,
        logicalFilename: "APEDA_Cert.pdf",
        files: [] as any,
        auditLog: [
          { action: "Created", byUserId: docs.id, byUserName: "Sarah Williams", at: new Date("2025-01-13T11:00:00Z").toISOString() },
          { action: "Approved", byUserId: admin.id, byUserName: "Admin User", at: new Date("2025-01-13T16:00:00Z").toISOString() },
        ] as any,
      })
    );

    // Additional documents for other orders
    documents.push(
      await storage.createDocument({
        documentId: "DOC-00012",
        orderId: orders[6].id,
        stage: "Sales",
        docType: "Quotation",
        status: "Draft",
        ownerId: sales.id,
        approverRole: "Director",
        approverUserId: director.id,
        version: 1,
        logicalFilename: "Initial_Quote.pdf",
        files: [] as any,
        auditLog: [
          { action: "Created", byUserId: sales.id, byUserName: "John Doe", at: new Date("2025-01-14T09:00:00Z").toISOString() },
        ] as any,
      }),
      await storage.createDocument({
        documentId: "DOC-00013",
        orderId: orders[7].id,
        stage: "Procurement",
        docType: "PO",
        status: "Approved",
        ownerId: procurement.id,
        approverRole: "Director",
        approverUserId: director.id,
        version: 1,
        logicalFilename: "Purchase_Order.pdf",
        files: [] as any,
        auditLog: [
          { action: "Created", byUserId: procurement.id, byUserName: "Mike Chen", at: new Date("2025-01-12T09:00:00Z").toISOString() },
          { action: "Approved", byUserId: director.id, byUserName: "Director Manager", at: new Date("2025-01-12T14:00:00Z").toISOString() },
        ] as any,
      }),
      await storage.createDocument({
        documentId: "DOC-00014",
        orderId: orders[9].id,
        stage: "ExportDocs",
        docType: "MSDS",
        status: "Submitted",
        ownerId: docs.id,
        approverRole: "Admin",
        approverUserId: admin.id,
        version: 1,
        logicalFilename: "MSDS_Certificate.pdf",
        files: [] as any,
        auditLog: [
          { action: "Created", byUserId: docs.id, byUserName: "Sarah Williams", at: new Date("2025-01-13T10:00:00Z").toISOString() },
          { action: "Submitted", byUserId: docs.id, byUserName: "Sarah Williams", at: new Date("2025-01-13T15:00:00Z").toISOString() },
        ] as any,
      }),
      await storage.createDocument({
        documentId: "DOC-00015",
        orderId: orders[9].id,
        stage: "ExportDocs",
        docType: "Certificate of Origin",
        status: "ChangesRequested",
        ownerId: docs.id,
        approverRole: "Director",
        approverUserId: director.id,
        version: 1,
        logicalFilename: "COO.pdf",
        files: [] as any,
        auditLog: [
          { action: "Created", byUserId: docs.id, byUserName: "Sarah Williams", at: new Date("2025-01-12T10:00:00Z").toISOString() },
          { action: "Submitted", byUserId: docs.id, byUserName: "Sarah Williams", at: new Date("2025-01-12T14:00:00Z").toISOString() },
          { action: "ChangesRequested", byUserId: director.id, byUserName: "Director Manager", at: new Date("2025-01-12T16:00:00Z").toISOString(), notes: "Update exporter details" },
        ] as any,
      })
    );

    console.log(`✅ Created ${documents.length} demo documents`);

    // Create 5 pending approvals
    console.log("Creating pending approvals...");
    
    // Find documents that need approvals
    const pendingDocs = documents.filter(d => 
      ["Submitted", "UnderReview"].includes(d.status) && d.approverUserId
    );

    const approvals = [];
    for (const doc of pendingDocs.slice(0, 5)) {
      const approval = await storage.createApproval({
        documentId: doc.id,
        requestedById: doc.ownerId,
        approverId: doc.approverUserId!,
        status: "Pending",
      });
      approvals.push(approval);
    }

    console.log(`✅ Created ${approvals.length} pending approvals`);

    // Create sample payments
    console.log("Creating sample payments...");
    
    const payments = await Promise.all([
      storage.createPayment({
        orderId: orders[3].id,
        type: "ClientRemittance",
        amount: 95000,
        currency: "USD",
        date: new Date("2025-01-20"),
        status: "Pending",
        files: [] as any,
        notes: "Awaiting LC confirmation",
      }),
      storage.createPayment({
        orderId: orders[4].id,
        type: "ClientRemittance",
        amount: 156000,
        currency: "USD",
        date: new Date("2025-01-15"),
        status: "Cleared",
        files: [] as any,
        notes: "Payment received via wire transfer",
      }),
      storage.createPayment({
        orderId: orders[5].id,
        type: "ClientRemittance",
        amount: 67000,
        currency: "USD",
        date: new Date("2025-01-25"),
        status: "Cleared",
        files: [] as any,
        notes: "Final payment completed",
      }),
    ]);

    console.log(`✅ Created ${payments.length} sample payments`);

    // Create sample templates
    console.log("Creating sample templates...");
    
    const templates = await Promise.all([
      storage.createTemplate({
        name: "Standard Quotation",
        docType: "Quotation",
        variables: ["clientName", "products", "totalValue", "validUntil"],
      }),
      storage.createTemplate({
        name: "Proforma Invoice Template",
        docType: "PI",
        variables: ["orderID", "clientName", "items", "amount", "terms"],
      }),
      storage.createTemplate({
        name: "Commercial Invoice",
        docType: "Invoice",
        variables: ["invoiceNo", "orderID", "lineItems", "totalAmount"],
      }),
      storage.createTemplate({
        name: "Packing List Standard",
        docType: "Packing List",
        variables: ["orderID", "packages", "grossWeight", "netWeight"],
      }),
    ]);

    console.log(`✅ Created ${templates.length} sample templates`);

    // Create activity logs
    console.log("Creating activity logs...");
    
    const activityLogs = [];
    for (const order of orders.slice(0, 5)) {
      activityLogs.push(
        await storage.createActivityLog({
          orderId: order.id,
          action: "Order Created",
          byUserId: sales.id,
          byUserName: "John Doe",
          notes: `Order ${order.orderId} created`,
        })
      );
    }

    console.log(`✅ Created ${activityLogs.length} activity logs`);

    console.log("\n🎉 Database seeding completed successfully!");
    console.log("\n📝 Demo Login Credentials:");
    console.log("  Admin:       admin@mmxtrading.com / admin123");
    console.log("  Director:    director@mmxtrading.com / director123");
    console.log("  Sales:       sales@mmxtrading.com / sales123");
    console.log("  Procurement: procurement@mmxtrading.com / procurement123");
    console.log("  Docs Team:   docs@mmxtrading.com / docs123");
    console.log("  Finance:     finance@mmxtrading.com / finance123");
    console.log("  Read Only:   readonly@mmxtrading.com / readonly123");
    
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

seed().then(() => {
  console.log("\n✅ Seed script completed");
  process.exit(0);
});
