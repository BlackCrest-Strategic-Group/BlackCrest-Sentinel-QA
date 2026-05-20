const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

async function generateRFQ(requirements) {
  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 2000,
    system: `You are a procurement intelligence expert. Analyze supplier requirements and generate optimal sourcing strategies. Consider cost, quality, lead time, risk, and backup options. Respond with structured JSON containing: rfqDraft (string), options (array of 3 objects with name/description/cost/leadTime/risk/recommended), riskAssessment (string), recommendation (string).`,
    messages: [{
      role: 'user',
      content: `Generate a sourcing strategy for these requirements:\n${JSON.stringify(requirements, null, 2)}`
    }]
  });

  const text = response.content[0].text;
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : { rfqDraft: text, options: [], recommendation: '' };
  } catch {
    return { rfqDraft: text, options: [], recommendation: '' };
  }
}

async function generateSupplierIntelligence(supplier, history) {
  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 1500,
    system: `You are a procurement risk analyst. Analyze supplier data and generate a comprehensive health report. Respond with structured JSON containing: qualityAssessment (string), deliveryAssessment (string), financialAssessment (string), riskLevel (low|medium|high|critical), riskFactors (array of strings), recommendations (array of strings), overallScore (0-100).`,
    messages: [{
      role: 'user',
      content: `Analyze this supplier:\n${JSON.stringify({ supplier, history }, null, 2)}`
    }]
  });

  const text = response.content[0].text;
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : { overallScore: 0, recommendations: [], riskLevel: 'medium' };
  } catch {
    return { overallScore: 0, recommendations: [], riskLevel: 'medium' };
  }
}

async function modelTariffImpact(scenario) {
  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 2000,
    system: `You are a supply chain economist specializing in tariff analysis and trade policy. Analyze tariff scenarios and their procurement impact. Respond with structured JSON containing: totalExposure (number in USD), costImpact (number in USD), affectedCategories (array), mitigationOptions (array of objects with strategy/costImpact/timeline/risk), recommendation (string), implementationTimeline (string).`,
    messages: [{
      role: 'user',
      content: `Model this tariff scenario:\n${JSON.stringify(scenario, null, 2)}`
    }]
  });

  const text = response.content[0].text;
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : { recommendation: text, mitigationOptions: [] };
  } catch {
    return { recommendation: text, mitigationOptions: [] };
  }
}

async function analyzeInvoiceAnomalies(invoice, historicalData) {
  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 1000,
    system: `You are a financial fraud detection expert. Analyze invoices for anomalies, price spikes, duplicates, and fraud signals. Respond with JSON: anomaliesDetected (boolean), flags (array of strings), riskLevel (low|medium|high), explanation (string), recommendedAction (string).`,
    messages: [{
      role: 'user',
      content: `Analyze this invoice:\n${JSON.stringify({ invoice, historicalData }, null, 2)}`
    }]
  });

  const text = response.content[0].text;
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : { anomaliesDetected: false, flags: [], riskLevel: 'low' };
  } catch {
    return { anomaliesDetected: false, flags: [], riskLevel: 'low' };
  }
}

async function analyzeNonConformanceRootCause(nc, supplierHistory) {
  const response = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 1000,
    system: `You are a quality management expert specializing in root cause analysis using the 5-Why methodology. Respond with JSON: rootCause (string), contributingFactors (array of strings), correctiveActions (array of strings), preventiveActions (array of strings), recurrenceRisk (low|medium|high).`,
    messages: [{
      role: 'user',
      content: `Analyze this non-conformance:\n${JSON.stringify({ nc, supplierHistory }, null, 2)}`
    }]
  });

  const text = response.content[0].text;
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : { rootCause: text, correctiveActions: [], recurrenceRisk: 'medium' };
  } catch {
    return { rootCause: text, correctiveActions: [], recurrenceRisk: 'medium' };
  }
}

module.exports = {
  generateRFQ,
  generateSupplierIntelligence,
  modelTariffImpact,
  analyzeInvoiceAnomalies,
  analyzeNonConformanceRootCause,
};
