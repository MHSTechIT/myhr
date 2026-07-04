import RequestPage from './RequestPage'

export default function SupportTickets() {
  return (
    <RequestPage
      title="Support Tickets" crumb="Operations / Support Tickets" endpoint="tickets"
      formTitle="Raise a Ticket" submitLabel="Submit Ticket"
      fixed={{ category: 'Support' }}
      fields={[
        { name: 'subject', label: 'Subject', required: true },
        { name: 'priority', label: 'Priority', type: 'select', choices: ['Low', 'Normal', 'High', 'Urgent'] },
      ]}
      columns={[
        { key: 'subject', label: 'Subject' },
        { key: 'priority', label: 'Priority' },
        { key: 'status', label: 'Status', badge: true },
      ]}
    />
  )
}
