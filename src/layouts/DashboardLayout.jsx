import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';

export const DashboardLayout = () => {
    return (
        <div className="flex flex-col h-screen overflow-hidden bg-dashboard-bg">
            <Navbar />
            <div className="flex flex-1 overflow-hidden">
                <Sidebar className="hidden md:block" />
                <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};
