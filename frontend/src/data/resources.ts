export type FieldType = 'text' | 'number' | 'date' | 'checkbox' | 'select' | 'multiselect' | 'textarea'

export interface Field {
  name: string
  label: string
  type?: FieldType
  options?: string // option-list name for select (GET /api/options/<name>)
  choices?: string[] // fixed select choices (no API)
  required?: boolean
}
export interface Column {
  key: string
  label: string
  badge?: boolean
}
export interface ResourceConfig {
  title: string
  group: string
  api: string
  columns: Column[]
  fields: Field[]
  readOnly?: boolean
}

const active: Field = { name: 'active', label: 'Active', type: 'checkbox' }

export const RESOURCES: Record<string, ResourceConfig> = {
  // ───────────── Masters ─────────────
  '/app/masters/company': {
    title: 'Company', group: 'Masters', api: 'companies',
    columns: [{ key: 'code', label: 'Code' }, { key: 'name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'phone', label: 'Phone' }, { key: 'active', label: 'Status', badge: true }],
    fields: [{ name: 'name', label: 'Name', required: true }, { name: 'code', label: 'Code' }, { name: 'email', label: 'Email' }, { name: 'phone', label: 'Phone' }, { name: 'address', label: 'Address', type: 'textarea' }, active],
  },
  '/app/masters/branch': {
    title: 'Branch', group: 'Masters', api: 'branches',
    columns: [{ key: 'code', label: 'Code' }, { key: 'name', label: 'Name' }, { key: 'company_name', label: 'Company' }, { key: 'city', label: 'City' }, { key: 'phone', label: 'Phone' }, { key: 'active', label: 'Status', badge: true }],
    fields: [{ name: 'name', label: 'Name', required: true }, { name: 'code', label: 'Code' }, { name: 'company_id', label: 'Company', type: 'select', options: 'companies' }, { name: 'city', label: 'City' }, { name: 'phone', label: 'Phone' }, { name: 'address', label: 'Address', type: 'textarea' }, active],
  },
  '/app/masters/department': {
    title: 'Department', group: 'Masters', api: 'departments',
    columns: [{ key: 'code', label: 'Code' }, { key: 'name', label: 'Name' }, { key: 'active', label: 'Status', badge: true }],
    fields: [{ name: 'name', label: 'Name', required: true }, { name: 'code', label: 'Code' }, active],
  },
  '/app/masters/designation': {
    title: 'Designation', group: 'Masters', api: 'designations',
    columns: [{ key: 'name', label: 'Name' }, { key: 'department_name', label: 'Departments' }, { key: 'active', label: 'Status', badge: true }],
    fields: [{ name: 'name', label: 'Name', required: true }, { name: 'department_ids', label: 'Departments', type: 'multiselect', options: 'departments' }, active],
  },
  '/app/masters/shift': {
    title: 'Shift', group: 'Masters', api: 'shifts',
    columns: [{ key: 'name', label: 'Name' }, { key: 'start_time', label: 'Start' }, { key: 'end_time', label: 'End' }, { key: 'active', label: 'Status', badge: true }],
    fields: [{ name: 'name', label: 'Name', required: true }, { name: 'start_time', label: 'Start Time' }, { name: 'end_time', label: 'End Time' }, active],
  },
  '/app/masters/holidays': {
    title: 'Holidays', group: 'Masters', api: 'holidays',
    columns: [{ key: 'name', label: 'Name' }, { key: 'holiday_date', label: 'Date' }, { key: 'type', label: 'Type' }, { key: 'active', label: 'Status', badge: true }],
    fields: [{ name: 'name', label: 'Name', required: true }, { name: 'holiday_date', label: 'Date', type: 'date', required: true }, { name: 'type', label: 'Type' }, active],
  },
  '/app/masters/leave-type': {
    title: 'Leave Type', group: 'Masters', api: 'leave-types',
    columns: [{ key: 'code', label: 'Code' }, { key: 'name', label: 'Name' }, { key: 'days_allowed', label: 'Days' }, { key: 'paid', label: 'Paid', badge: true }, { key: 'active', label: 'Status', badge: true }],
    fields: [{ name: 'name', label: 'Name', required: true }, { name: 'code', label: 'Code' }, { name: 'days_allowed', label: 'Days Allowed', type: 'number' }, { name: 'paid', label: 'Paid', type: 'checkbox' }, active],
  },
  '/app/masters/role': {
    title: 'Role', group: 'Masters', api: 'roles',
    columns: [{ key: 'name', label: 'Name' }, { key: 'level', label: 'Level' }, { key: 'active', label: 'Status', badge: true }],
    fields: [{ name: 'name', label: 'Name', required: true }, { name: 'level', label: 'Level', type: 'number' }, active],
  },
  '/app/masters/screen': {
    title: 'Screen', group: 'Masters', api: 'screens',
    columns: [{ key: 'name', label: 'Name' }, { key: 'module', label: 'Module' }, { key: 'url', label: 'URL' }, { key: 'active', label: 'Status', badge: true }],
    fields: [{ name: 'name', label: 'Name', required: true }, { name: 'module', label: 'Module' }, { name: 'url', label: 'URL' }, active],
  },
  '/app/masters/user-screen-access': {
    title: 'User Screen Access', group: 'Masters', api: 'user-screen-access',
    columns: [{ key: 'role_name', label: 'Role' }, { key: 'screen_name', label: 'Screen' }, { key: 'can_view', label: 'View', badge: true }, { key: 'can_edit', label: 'Edit', badge: true }],
    fields: [{ name: 'role_id', label: 'Role', type: 'select', options: 'roles', required: true }, { name: 'screen_id', label: 'Screen', type: 'select', options: 'screens', required: true }, { name: 'can_view', label: 'Can View', type: 'checkbox' }, { name: 'can_edit', label: 'Can Edit', type: 'checkbox' }],
  },

  // ───────────── Operations ─────────────
  '/app/operations/employee': {
    title: 'Employee', group: 'Operations', api: 'employees',
    columns: [
      { key: 'status', label: 'Employment Status', badge: true },
      { key: 'emp_code', label: 'Emp.ID' },
      { key: 'prefix', label: 'Prefix' },
      { key: 'full_name', label: 'Employee Name as per Aadhar' },
      { key: 'date_of_joining', label: 'D.O.J' },
      { key: 'confirmation_date', label: 'Confirmation Date' },
      { key: 'relieving_month', label: 'Reliving Month' },
      { key: 'employment_type', label: 'Employement Type' },
      { key: 'company_name', label: 'Company Name' },
      { key: 'department_name', label: 'Department' },
      { key: 'designation_name', label: 'Designation' },
      { key: 'gender', label: 'Gender' },
      { key: 'dob', label: 'Date of Birth' },
      { key: 'reporting_manager', label: 'Reporting Manager' },
      { key: 'team_leader', label: 'Team Leader' },
      { key: 'manager', label: 'Manager' },
      { key: 'location', label: 'Location' },
      { key: 'educational_qualifications', label: 'Educational Qualifications' },
      { key: 'degree', label: 'Degree' },
      { key: 'total_experience', label: "Total year's Experiences" },
      { key: 'experience_mhs', label: 'Experiences in MHS' },
      { key: 'age', label: 'Age' },
      { key: 'spouse_name', label: 'Spouse Name' },
      { key: 'spouse_dob', label: 'Spouse D.O.B' },
      { key: 'father_mother_name', label: 'Father Name/Mother' },
      { key: 'blood_group', label: 'Blood Group' },
      { key: 'personal_mobile', label: 'Personal Mobile number' },
      { key: 'mhs_email', label: 'MHS Email ID' },
      { key: 'personal_email', label: 'Personal Email ID' },
      { key: 'local_address', label: 'Local Address' },
      { key: 'permanent_address', label: 'Permanent Address' },
      { key: 'employment_mode', label: 'Employment Type Full Time/Part Time' },
      { key: 'emergency_contact_name', label: 'Emerency Contact Name' },
      { key: 'emergency_contact_number', label: 'Emergency Contact Numer' },
      { key: 'pan', label: 'PAN' },
      { key: 'aadhar_no', label: 'Aadhar No' },
      { key: 'uan_no', label: 'UAN No' },
      { key: 'ctc', label: 'CTC' },
      { key: 'bank_account', label: 'Bank Account Number' },
      { key: 'ifsc_code', label: 'IFSC Code' },
      { key: 'bank_name', label: 'Bank Name' },
    ],
    fields: [
      { name: 'emp_code', label: 'Emp.ID', required: true },
      { name: 'status', label: 'Employment Status', type: 'select', choices: ['Active', 'Probation', 'Confirmed', 'On Notice', 'Relieved'] },
      { name: 'prefix', label: 'Prefix', type: 'select', choices: ['Mr', 'Ms', 'Mrs', 'Dr'] },
      { name: 'first_name', label: 'Employee Name as per Aadhar', required: true },
      { name: 'date_of_joining', label: 'D.O.J', type: 'date' },
      { name: 'confirmation_date', label: 'Confirmation Date', type: 'date' },
      { name: 'relieving_month', label: 'Reliving Month' },
      { name: 'employment_type', label: 'Employement Type', type: 'select', choices: ['Permanent', 'Contract', 'Intern', 'Consultant'] },
      { name: 'employment_mode', label: 'Employment Type Full Time/Part Time', type: 'select', choices: ['Full Time', 'Part Time'] },
      { name: 'company_id', label: 'Company Name', type: 'select', options: 'companies' },
      { name: 'department_id', label: 'Department', type: 'select', options: 'departments' },
      { name: 'designation_id', label: 'Designation', type: 'select', options: 'designations' },
      { name: 'gender', label: 'Gender', type: 'select', choices: ['Male', 'Female', 'Other'] },
      { name: 'dob', label: 'Date of Birth', type: 'date' },
      { name: 'age', label: 'Age', type: 'number' },
      { name: 'reporting_manager', label: 'Reporting Manager' },
      { name: 'team_leader', label: 'Team Leader' },
      { name: 'manager', label: 'Manager' },
      { name: 'location', label: 'Location' },
      { name: 'educational_qualifications', label: 'Educational Qualifications', type: 'textarea' },
      { name: 'degree', label: 'Degree' },
      { name: 'total_experience', label: "Total year's Experiences" },
      { name: 'experience_mhs', label: 'Experiences in MHS' },
      { name: 'spouse_name', label: 'Spouse Name' },
      { name: 'spouse_dob', label: 'Spouse D.O.B', type: 'date' },
      { name: 'father_mother_name', label: 'Father Name/Mother' },
      { name: 'blood_group', label: 'Blood Group', type: 'select', choices: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'] },
      { name: 'personal_mobile', label: 'Personal Mobile number' },
      { name: 'mhs_email', label: 'MHS Email ID' },
      { name: 'personal_email', label: 'Personal Email ID' },
      { name: 'local_address', label: 'Local Address', type: 'textarea' },
      { name: 'permanent_address', label: 'Permanent Address', type: 'textarea' },
      { name: 'emergency_contact_name', label: 'Emerency Contact Name' },
      { name: 'emergency_contact_number', label: 'Emergency Contact Numer' },
      { name: 'pan', label: 'PAN' },
      { name: 'aadhar_no', label: 'Aadhar No' },
      { name: 'uan_no', label: 'UAN No' },
      { name: 'ctc', label: 'CTC' },
      { name: 'bank_account', label: 'Bank Account Number' },
      { name: 'ifsc_code', label: 'IFSC Code' },
      { name: 'bank_name', label: 'Bank Name' },
    ],
  },
  '/app/operations/my-team': {
    title: 'My Team', group: 'Operations', api: 'employees', readOnly: true,
    columns: [{ key: 'emp_code', label: 'Code' }, { key: 'first_name', label: 'First Name' }, { key: 'last_name', label: 'Last Name' }, { key: 'department_name', label: 'Department' }, { key: 'designation_name', label: 'Designation' }, { key: 'status', label: 'Status', badge: true }],
    fields: [],
  },
  '/app/operations/leave-request': {
    title: 'Leave Request', group: 'Operations', api: 'leave-requests',
    columns: [{ key: 'emp_code', label: 'Code' }, { key: 'employee_name', label: 'Employee' }, { key: 'leave_type_name', label: 'Type' }, { key: 'from_date', label: 'From' }, { key: 'to_date', label: 'To' }, { key: 'days', label: 'Days' }, { key: 'status', label: 'Status', badge: true }],
    fields: [{ name: 'employee_id', label: 'Employee', type: 'select', options: 'employees', required: true }, { name: 'leave_type_id', label: 'Leave Type', type: 'select', options: 'leave-types', required: true }, { name: 'from_date', label: 'From', type: 'date', required: true }, { name: 'to_date', label: 'To', type: 'date', required: true }, { name: 'days', label: 'Days', type: 'number' }, { name: 'reason', label: 'Reason', type: 'textarea' }, { name: 'status', label: 'Status' }],
  },
  '/app/operations/leave-approval': {
    title: 'Leave Approval', group: 'Operations', api: 'leave-requests',
    columns: [{ key: 'emp_code', label: 'Code' }, { key: 'employee_name', label: 'Employee' }, { key: 'leave_type_name', label: 'Type' }, { key: 'from_date', label: 'From' }, { key: 'to_date', label: 'To' }, { key: 'status', label: 'Status', badge: true }],
    fields: [{ name: 'status', label: 'Status', type: 'select', choices: ['Pending', 'Approved', 'Rejected'], required: true }, { name: 'approver_note', label: 'Approver Note', type: 'textarea' }],
  },
  '/app/operations/leave-history': {
    title: 'Leave History', group: 'Operations', api: 'leave-requests', readOnly: true,
    columns: [{ key: 'emp_code', label: 'Code' }, { key: 'employee_name', label: 'Employee' }, { key: 'leave_type_name', label: 'Type' }, { key: 'from_date', label: 'From' }, { key: 'to_date', label: 'To' }, { key: 'days', label: 'Days' }, { key: 'status', label: 'Status', badge: true }],
    fields: [],
  },
  '/app/operations/payroll': {
    title: 'Payroll', group: 'Operations', api: 'payroll',
    columns: [{ key: 'employee_name', label: 'Employee' }, { key: 'period', label: 'Period' }, { key: 'basic', label: 'Basic' }, { key: 'allowances', label: 'Allowances' }, { key: 'deductions', label: 'Deductions' }, { key: 'net', label: 'Net' }, { key: 'status', label: 'Status', badge: true }],
    fields: [{ name: 'employee_id', label: 'Employee', type: 'select', options: 'employees', required: true }, { name: 'period', label: 'Period (e.g. 2026-07)', required: true }, { name: 'basic', label: 'Basic', type: 'number' }, { name: 'allowances', label: 'Allowances', type: 'number' }, { name: 'deductions', label: 'Deductions', type: 'number' }, { name: 'net', label: 'Net', type: 'number' }, { name: 'status', label: 'Status' }],
  },
  '/app/operations/recruitment': {
    title: 'Recruitment', group: 'Operations', api: 'recruitment',
    columns: [{ key: 'position', label: 'Position' }, { key: 'department_name', label: 'Department' }, { key: 'openings', label: 'Openings' }, { key: 'status', label: 'Status', badge: true }, { key: 'posted_at', label: 'Posted' }],
    fields: [{ name: 'position', label: 'Position', required: true }, { name: 'department_id', label: 'Department', type: 'select', options: 'departments' }, { name: 'openings', label: 'Openings', type: 'number' }, { name: 'status', label: 'Status' }, { name: 'posted_at', label: 'Posted On', type: 'date' }],
  },
  '/app/operations/transfer': {
    title: 'Transfer', group: 'Operations', api: 'transfers',
    columns: [{ key: 'employee_name', label: 'Employee' }, { key: 'from_branch_name', label: 'From' }, { key: 'to_branch_name', label: 'To' }, { key: 'effective_date', label: 'Effective' }, { key: 'status', label: 'Status', badge: true }],
    fields: [{ name: 'employee_id', label: 'Employee', type: 'select', options: 'employees', required: true }, { name: 'from_branch_id', label: 'From Branch', type: 'select', options: 'branches' }, { name: 'to_branch_id', label: 'To Branch', type: 'select', options: 'branches' }, { name: 'effective_date', label: 'Effective Date', type: 'date' }, { name: 'reason', label: 'Reason', type: 'textarea' }, { name: 'status', label: 'Status' }],
  },
  '/app/operations/grievance': {
    title: 'Grievance', group: 'Operations', api: 'grievances',
    columns: [{ key: 'employee_name', label: 'Employee' }, { key: 'subject', label: 'Subject' }, { key: 'status', label: 'Status', badge: true }],
    fields: [{ name: 'employee_id', label: 'Employee', type: 'select', options: 'employees', required: true }, { name: 'subject', label: 'Subject', required: true }, { name: 'description', label: 'Description', type: 'textarea' }, { name: 'status', label: 'Status' }],
  },
  '/app/operations/complaints-feedback': {
    title: 'Complaints & Feedback', group: 'Operations', api: 'support-tickets',
    columns: [{ key: 'employee_name', label: 'Employee' }, { key: 'subject', label: 'Subject' }, { key: 'category', label: 'Category' }, { key: 'priority', label: 'Priority' }, { key: 'status', label: 'Status', badge: true }],
    fields: [{ name: 'employee_id', label: 'Employee', type: 'select', options: 'employees' }, { name: 'subject', label: 'Subject', required: true }, { name: 'category', label: 'Category' }, { name: 'priority', label: 'Priority' }, { name: 'status', label: 'Status' }],
  },
  '/app/operations/news-events': {
    title: 'News & Events', group: 'Operations', api: 'news-events',
    columns: [{ key: 'title', label: 'Title' }, { key: 'type', label: 'Type' }, { key: 'event_date', label: 'Date' }],
    fields: [{ name: 'title', label: 'Title', required: true }, { name: 'type', label: 'Type' }, { name: 'event_date', label: 'Date', type: 'date' }, { name: 'body', label: 'Body', type: 'textarea' }],
  },
  '/app/operations/support-ticket': {
    title: 'Support Tickets', group: 'Operations', api: 'support-tickets',
    columns: [{ key: 'employee_name', label: 'Employee' }, { key: 'subject', label: 'Subject' }, { key: 'category', label: 'Category' }, { key: 'priority', label: 'Priority' }, { key: 'status', label: 'Status', badge: true }],
    fields: [{ name: 'employee_id', label: 'Employee', type: 'select', options: 'employees' }, { name: 'subject', label: 'Subject', required: true }, { name: 'category', label: 'Category' }, { name: 'priority', label: 'Priority' }, { name: 'status', label: 'Status' }],
  },

  // ───────────── Reports (read-only) ─────────────
  '/app/reports/employee': {
    title: 'Employee Report', group: 'Reports', api: 'employees', readOnly: true,
    columns: [{ key: 'emp_code', label: 'Code' }, { key: 'first_name', label: 'First Name' }, { key: 'last_name', label: 'Last Name' }, { key: 'department_name', label: 'Department' }, { key: 'branch_name', label: 'Branch' }, { key: 'status', label: 'Status', badge: true }],
    fields: [],
  },
  '/app/reports/attendance': {
    title: 'Attendance Report', group: 'Reports', api: 'employees', readOnly: true,
    columns: [{ key: 'emp_code', label: 'Code' }, { key: 'first_name', label: 'First Name' }, { key: 'department_name', label: 'Department' }, { key: 'shift_name', label: 'Shift' }, { key: 'status', label: 'Status', badge: true }],
    fields: [],
  },
  '/app/reports/employee-exit': {
    title: 'Employee Exit Report', group: 'Reports', api: 'employees', readOnly: true,
    columns: [{ key: 'emp_code', label: 'Code' }, { key: 'first_name', label: 'First Name' }, { key: 'department_name', label: 'Department' }, { key: 'status', label: 'Status', badge: true }],
    fields: [],
  },
  '/app/reports/employee-transfer': {
    title: 'Employee Transfer Report', group: 'Reports', api: 'transfers', readOnly: true,
    columns: [{ key: 'employee_name', label: 'Employee' }, { key: 'from_branch_name', label: 'From' }, { key: 'to_branch_name', label: 'To' }, { key: 'effective_date', label: 'Effective' }, { key: 'status', label: 'Status', badge: true }],
    fields: [],
  },
  '/app/reports/grievance': {
    title: 'Grievance Report', group: 'Reports', api: 'grievances', readOnly: true,
    columns: [{ key: 'employee_name', label: 'Employee' }, { key: 'subject', label: 'Subject' }, { key: 'status', label: 'Status', badge: true }],
    fields: [],
  },
  '/app/reports/education': {
    title: 'Education Report', group: 'Reports', api: 'employees', readOnly: true,
    columns: [{ key: 'emp_code', label: 'Code' }, { key: 'first_name', label: 'First Name' }, { key: 'department_name', label: 'Department' }],
    fields: [],
  },
  '/app/reports/immigration': {
    title: 'Immigration Report', group: 'Reports', api: 'employees', readOnly: true,
    columns: [{ key: 'emp_code', label: 'Code' }, { key: 'first_name', label: 'First Name' }, { key: 'branch_name', label: 'Branch' }],
    fields: [],
  },
}
