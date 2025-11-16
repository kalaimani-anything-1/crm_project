//ai-service.ts
import OpenAI from "openai";
import type { Order, Document, Template } from "../shared/schema";
const pdfParse = (await import("pdf-parse")).default;
import { createWorker } from "tesseract.js"; // OCR library

// Initialize OpenAI client with Replit AI Integrations
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
});

export interface GeneratedDocumentData {
  docType: string;
  content: string;
  extractedFields: Record<string, any>;
  confidence: number;
}

export class AIService {
  /**
   * Generate document content from template using order data
   */
  async generateDocumentFromTemplate(
    order: Order,
    template: Template,
    additionalContext?: string
  ): Promise<GeneratedDocumentData> {
    const prompt = `You are an expert export trading document generator. Generate a professional ${template.docType} document based on the following information:

Order Details:
- Order ID: ${order.orderId}
- Client: ${order.clientName}
- Client Email: ${order.clientEmail}
- Client Phone: ${order.clientPhone || "N/A"}
- Billing Address: ${order.billingAddress || "N/A"}
- Shipping Address: ${order.shippingAddress || "N/A"}
- Current Stage: ${order.currentStage}
- Status: ${order.status}
- Value Estimate: $${order.valueEstimate || "TBD"}
- Due Date: ${order.dueDate ? new Date(order.dueDate).toLocaleDateString() : "TBD"}
- Notes: ${order.notes || "None"}

${additionalContext ? `Additional Context:\n${additionalContext}` : ""}

Template Variables Available: ${template.variables?.join(", ") || "None"}

Instructions:
1. Generate a complete, professional ${template.docType} document
2. Use proper business formatting and language
3. Include all necessary sections (header, body, footer, terms & conditions if applicable)
4. Auto-fill all available data fields
5. Mark any missing required information with [REQUIRES_INPUT: field_name]
6. Return the document in a structured format

Return your response in JSON format with:
{
  "content": "The complete document text",
  "extractedFields": {
    "field_name": "field_value"
  },
  "confidence": 0.0-1.0
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert export trading document generator. Generate professional, accurate business documents.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3, // Lower temperature for more consistent output
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");

    return {
      docType: template.docType,
      content: result.content || "",
      extractedFields: result.extractedFields || {},
      confidence: result.confidence || 0.85,
    };
  }

  /**
   * Extract text from file buffer (PDF or Image OCR)
   */
  async extractTextFromFile(fileBuffer: Buffer, mimeType: string): Promise<string> {
    let extractedText = "";

    if (mimeType === "application/pdf") {
      // Use pdf-parse to extract text from PDF
      const pdfData = await pdfParse(fileBuffer);  // Correct usage
      extractedText = pdfData.text;  // pdf-parse returns text in the 'text' property
    } else if (mimeType.startsWith("image/")) {
      // Perform OCR on image - properly initialize Tesseract worker
      const worker = await createWorker();
      try {
        // Reinitialize the worker and load the language
        await worker.load();
        await worker.reinitialize("eng");  // Use reinitialize instead of loadLanguage and initialize
        const { data: { text } } = await worker.recognize(fileBuffer); // Extract text
        extractedText = text;
      } finally {
        await worker.terminate(); // Clean up the worker
      }
    } else if (mimeType.startsWith("text/")) {
      // For plain text files
      extractedText = fileBuffer.toString("utf-8");
    } else {
      throw new Error(`Unsupported file type: ${mimeType}`);
    }

    return extractedText;
  }

  /**
   * Extract structured data from uploaded document files with real OCR
   */
  async extractDataFromDocument(
    fileBuffer: Buffer,
    mimeType: string,
    docType: string
  ): Promise<Record<string, any>> {
    // First, extract text using OCR/PDF parsing
    const extractedText = await this.extractTextFromFile(fileBuffer, mimeType);

    if (!extractedText || extractedText.trim().length === 0) {
      throw new Error("No text could be extracted from the document");
    }

    // Then use AI to structure the extracted text
    const prompt = `You are an expert at extracting structured data from export trading documents.

Document Type: ${docType}
Extracted Document Content:
${extractedText}

Extract the following information if available:
- Client/Company name
- Contact information (email, phone)
- Addresses (billing, shipping)
- Product details
- Quantities and values
- Dates (order date, delivery date, payment terms)
- Payment terms and conditions
- Any other relevant business data

Return the extracted data in JSON format with clear field names.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert at extracting structured data from business documents.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.1, // Very low temperature for accurate extraction
    });

    return JSON.parse(response.choices[0].message.content || "{}");
  }

  /**
   * Validate document completeness and suggest improvements
   */
  async validateDocument(
    documentContent: string,
    docType: string
  ): Promise<{
    isComplete: boolean;
    missingFields: string[];
    suggestions: string[];
    score: number;
  }> {
    const prompt = `You are an expert at validating export trading documents.

Document Type: ${docType}
Document Content:
${documentContent}

Analyze this document and provide:
1. Whether it's complete and ready for approval
2. List of any missing required fields
3. Suggestions for improvement
4. Overall completeness score (0-100)

Return your analysis in JSON format:
{
  "isComplete": boolean,
  "missingFields": ["field1", "field2"],
  "suggestions": ["suggestion1", "suggestion2"],
  "score": 0-100
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini", // Use mini model for validation
      messages: [
        {
          role: "system",
          content: "You are an expert at validating business documents for completeness and accuracy.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.2,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");

    return {
      isComplete: result.isComplete || false,
      missingFields: result.missingFields || [],
      suggestions: result.suggestions || [],
      score: result.score || 0,
    };
  }

  /**
   * Determine which approver role is needed for a document
   */
  async determineApproverRole(
    docType: string,
    orderStage: string,
    documentContent?: string
  ): Promise<string> {
    const prompt = `You are an expert at export trading workflows and approvals.

Document Type: ${docType}
Current Order Stage: ${orderStage}
${documentContent ? `Document Preview: ${documentContent.substring(0, 500)}...` : ""}

Based on the document type and order stage, determine which role should approve this document.

Available roles:
- Admin (can approve everything)
- Director (senior approval for high-value or critical documents)
- Sales (sales-related documents)
- Procurement (procurement and vendor documents)
- DocsTeam (export documentation)
- Finance (financial and payment documents)

Return the most appropriate role as a single word (e.g., "Director", "Finance", "DocsTeam").`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are an expert at business workflow management.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.1,
    });

    const role = (response.choices[0].message.content || "Director").trim();
    
    // Validate role is one of the allowed values
    const validRoles = ["Admin", "Director", "Sales", "Procurement", "DocsTeam", "Finance"];
    return validRoles.includes(role) ? role : "Director";
  }

  /**
   * Generate bulk documents for an order (all 100+ documents at once)
   */
  async generateBulkDocuments(
    order: Order,
    templates: Template[]
  ): Promise<GeneratedDocumentData[]> {
    // Generate documents in parallel for speed
    const promises = templates.map((template) =>
      this.generateDocumentFromTemplate(order, template)
    );

    return Promise.all(promises);
  }

  /**
   * Smart field auto-fill using AI
   */
  async autoFillFields(
    documentContent: string,
    orderData: Order,
    existingFields: Record<string, any>
  ): Promise<Record<string, any>> {
    const prompt = `You are an expert at auto-filling business document fields.

Document Content:
${documentContent}

Order Data:
${JSON.stringify(orderData, null, 2)}

Existing Fields:
${JSON.stringify(existingFields, null, 2)}

Analyze the document and order data to intelligently fill in any missing fields. Use context clues from the document to infer appropriate values.

Return a complete set of fields in JSON format, preserving existing fields and adding new ones where appropriate.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert at auto-filling business document fields with high accuracy.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.2,
    });

    return JSON.parse(response.choices[0].message.content || "{}");
  }
}

export const aiService = new AIService();
