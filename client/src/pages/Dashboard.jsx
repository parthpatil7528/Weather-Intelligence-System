import DashboardPage from './DashboardPage.jsx';
export default function Dashboard() {
  return (
    <div className="w-full max-w-full min-w-0 overflow-x-hidden p-4 sm:p-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-full">
        <div className="col-span-2 sm:col-span-4">
          <DashboardPage />
        </div>
      </div>
    </div>
  );
}
