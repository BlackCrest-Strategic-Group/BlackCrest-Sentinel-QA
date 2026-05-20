const Supplier = require('../models/Supplier');
const NonConformance = require('../models/NonConformance');
const ComplianceDocument = require('../models/ComplianceDocument');
const AuditLog = require('../models/AuditLog');

async function getExpiringCertifications(tenantId, daysAhead = 90) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() + daysAhead);

  const suppliers = await Supplier.find({ tenantId });
  const alerts = [];

  for (const supplier of suppliers) {
    for (const cert of supplier.certifications) {
      if (cert.expiresAt && cert.expiresAt <= cutoff) {
        const daysLeft = Math.ceil((cert.expiresAt - Date.now()) / 86400000);
        alerts.push({
          supplierId: supplier._id,
          supplierName: supplier.name,
          standard: cert.standard,
          expiresAt: cert.expiresAt,
          daysLeft,
          status: daysLeft <= 0 ? 'expired' : 'expiring',
        });
      }
    }
  }

  return alerts;
}

async function getKPIs(tenantId) {
  const [suppliers, nonConformances, auditLogs] = await Promise.all([
    Supplier.find({ tenantId, status: 'approved' }),
    NonConformance.find({ tenantId }),
    AuditLog.countDocuments({ tenantId }),
  ]);

  const avgQuality = suppliers.reduce((s, x) => s + (x.qualityScore || 0), 0) / (suppliers.length || 1);
  const avgDelivery = suppliers.reduce((s, x) => s + (x.onTimeDeliveryRate || 0), 0) / (suppliers.length || 1);
  const openNCs = nonConformances.filter(n => n.status !== 'closed').length;
  const closedNCs = nonConformances.filter(n => n.status === 'closed').length;

  return {
    approvedSuppliers: suppliers.length,
    avgQualityScore: Math.round(avgQuality * 10) / 10,
    avgOnTimeDelivery: Math.round(avgDelivery * 10) / 10,
    openNonConformances: openNCs,
    closedNonConformances: closedNCs,
    totalAuditEvents: auditLogs,
    ncResolutionRate: nonConformances.length
      ? Math.round((closedNCs / nonConformances.length) * 100)
      : 100,
  };
}

async function generateManagementReview(tenantId) {
  const kpis = await getKPIs(tenantId);
  const certAlerts = await getExpiringCertifications(tenantId, 90);
  const recentNCs = await NonConformance.find({ tenantId })
    .sort({ createdAt: -1 })
    .limit(10)
    .populate('supplierId', 'name');

  return {
    generatedAt: new Date(),
    kpis,
    certificationAlerts: certAlerts,
    recentNonConformances: recentNCs,
    summary: {
      qualityStatus: kpis.avgQualityScore >= 97 ? 'on_target' : 'below_target',
      deliveryStatus: kpis.avgOnTimeDelivery >= 95 ? 'on_target' : 'below_target',
      complianceStatus: certAlerts.filter(a => a.status === 'expired').length === 0 ? 'compliant' : 'action_required',
    },
  };
}

module.exports = { getExpiringCertifications, getKPIs, generateManagementReview };
