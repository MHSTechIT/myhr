import RequestPage from './RequestPage'

export default function ComplaintsFeedback() {
  return (
    <RequestPage
      title="Complaints & Feedback" crumb="Operations / Complaints & Feedback" endpoint="tickets"
      formTitle="Share Complaint / Feedback" submitLabel="Submit"
      fields={[
        { name: 'subject', label: 'Subject', required: true },
        { name: 'category', label: 'Type', type: 'select', choices: ['Complaint', 'Feedback', 'Suggestion'] },
      ]}
      columns={[
        { key: 'subject', label: 'Subject' },
        { key: 'category', label: 'Type' },
        { key: 'status', label: 'Status', badge: true },
      ]}
    />
  )
}
