import WFHRequestsList from '../../components/hr/WFHRequestsList';

export default function WFHRequestsPage() {
  return (
    <div className="p-6 animate-in fade-in duration-500">
      {/* 
        This page acts as a container. 
        You can easily add a FilterBar or Page Title header here 
        without affecting the table logic. 
      */}
      <WFHRequestsList />
    </div>
  );
}