export default function HealthReport({ report }) {
  if (!report) return null;
  return <section className="report">
    <div className="reportHeader"><h2>Health Intake Report</h2><span className={report.status === 'COMPLETE' ? 'pill good' : 'pill'}>{report.status}</span></div>
    <p className="summary">{report.summary}</p>
    <div className="grid">
      <Field label="Patient Name" value={report.patientName} />
      <Field label="Main Concern" value={report.chiefComplaint} />
      <Field label="Duration" value={report.duration} />
      <Field label="Severity" value={report.severity} />
    </div>
    <Field label="Associated Symptoms" value={(report.associatedSymptoms || []).join(', ') || 'None provided'} />
    <Field label="Follow-up / Red Flags" value={report.flaggedFollowUp} />
    <small>This is an intake summary, not a diagnosis or medical advice.</small>
  </section>;
}
function Field({ label, value }) { return <div className="field"><b>{label}</b><span>{value || 'Not Provided'}</span></div>; }
