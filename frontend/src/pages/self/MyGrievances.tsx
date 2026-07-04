import RequestPage from './RequestPage'

export default function MyGrievances() {
  return (
    <RequestPage
      title="Grievance" crumb="Operations / Grievance" endpoint="grievances"
      formTitle="Raise a Grievance" submitLabel="Submit Grievance"
      fields={[
        { name: 'subject', label: 'Subject', required: true },
        { name: 'description', label: 'Description', type: 'textarea' },
      ]}
      columns={[
        { key: 'subject', label: 'Subject' },
        { key: 'description', label: 'Description' },
        { key: 'status', label: 'Status', badge: true },
      ]}
    />
  )
}
