import LeaveRequestsList from '../../components/hr/LeaveRequestsList';

export default function LeaveRequestsPage() {
  return (
    <div className="p-6">
      {/* Any page-specific headers or toolbars go here */}
      <LeaveRequestsList />
    </div>
  );
}