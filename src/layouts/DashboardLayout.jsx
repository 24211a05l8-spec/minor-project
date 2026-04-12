import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';

export const DashboardLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
    const closeSidebar  = () => setIsSidebarOpen(false);

    return (
        <div
            className="flex flex-col h-screen overflow-hidden relative"
            style={{ background: 'var(--ag-bg-void)' }}
        >
            {/* Background grid dots */}
            <div className="absolute inset-0 ag-grid-bg pointer-events-none opacity-60 z-0" />
            <div className="absolute inset-0 ag-radial-glow pointer-events-none z-0" />

            <div className="relative z-10 flex flex-col h-full">
                <Navbar onToggleSidebar={toggleSidebar} />

                <div className="flex flex-1 overflow-hidden">
                    <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />

                    <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 w-full custom-scrollbar">
                        <div className="max-w-7xl mx-auto h-full">
                            <Outlet />
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
};
