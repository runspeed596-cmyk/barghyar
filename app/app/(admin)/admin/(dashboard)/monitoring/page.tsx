'use client';

import { Activity, Server, Cpu, Database } from 'lucide-react';

export default function AdminMonitoringPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">مانیتورینگ سیستم</h1>
                    <p className="text-gray-500 mt-1">وضعیت سلامت سرورها و سرویس‌ها</p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-100">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-bold">همه سیستم‌ها نرمال هستند</span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm relative overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><Server className="w-6 h-6" /></div>
                        <span className="text-xs font-mono text-gray-400">UPTIME: 99.9%</span>
                    </div>
                    <h3 className="text-gray-500 text-sm font-medium">Backend API</h3>
                    <p className="text-2xl font-bold text-gray-800 mt-1 font-mono">Running</p>
                    <div className="absolute bottom-0 left-0 w-full h-1 bg-emerald-500"></div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm relative overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-purple-50 text-purple-600 rounded-xl"><Database className="w-6 h-6" /></div>
                        <span className="text-xs font-mono text-gray-400">CONN: 45</span>
                    </div>
                    <h3 className="text-gray-500 text-sm font-medium">Database (PostgreSQL)</h3>
                    <p className="text-2xl font-bold text-gray-800 mt-1 font-mono">Healthy</p>
                    <div className="absolute bottom-0 left-0 w-full h-1 bg-emerald-500"></div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm relative overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-amber-50 text-amber-600 rounded-xl"><Cpu className="w-6 h-6" /></div>
                        <span className="text-xs font-mono text-gray-400">LOAD: 12%</span>
                    </div>
                    <h3 className="text-gray-500 text-sm font-medium">CPU Usage</h3>
                    <p className="text-2xl font-bold text-gray-800 mt-1 font-mono">Low</p>
                    <div className="absolute bottom-0 left-0 w-full h-1 bg-emerald-500"></div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm relative overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-rose-50 text-rose-600 rounded-xl"><Activity className="w-6 h-6" /></div>
                        <span className="text-xs font-mono text-gray-400">LATENCY: 45ms</span>
                    </div>
                    <h3 className="text-gray-500 text-sm font-medium">Response Time</h3>
                    <p className="text-2xl font-bold text-gray-800 mt-1 font-mono">Fast</p>
                    <div className="absolute bottom-0 left-0 w-full h-1 bg-emerald-500"></div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Logs */}
                <div className="bg-slate-900 rounded-2xl p-6 shadow-lg text-white font-mono text-sm overflow-hidden">
                    <h3 className="text-slate-400 mb-4 border-b border-slate-700 pb-2">System Logs</h3>
                    <div className="space-y-2 h-64 overflow-y-auto">
                        <div className="flex gap-3">
                            <span className="text-slate-500">14:23:01</span>
                            <span className="text-emerald-400">[INFO]</span>
                            <span>User logged in: admin</span>
                        </div>
                        <div className="flex gap-3">
                            <span className="text-slate-500">14:22:45</span>
                            <span className="text-emerald-400">[INFO]</span>
                            <span>Payment gateway response: SUCCESS</span>
                        </div>
                        <div className="flex gap-3">
                            <span className="text-slate-500">14:20:12</span>
                            <span className="text-amber-400">[WARN]</span>
                            <span>High memory usage detected on node-2</span>
                        </div>
                        <div className="flex gap-3">
                            <span className="text-slate-500">14:15:00</span>
                            <span className="text-emerald-400">[INFO]</span>
                            <span>Scheduled backup completed</span>
                        </div>
                        <div className="flex gap-3">
                            <span className="text-slate-500">14:10:22</span>
                            <span className="text-red-400">[ERROR]</span>
                            <span>Connection timeout: SMS Gateway</span>
                        </div>
                        <div className="flex gap-3">
                            <span className="text-slate-500">14:05:11</span>
                            <span className="text-emerald-400">[INFO]</span>
                            <span>New project created: ID #1024</span>
                        </div>
                    </div>
                </div>

                {/* API Status Table */}
                <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
                    <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                        <h3 className="font-bold text-gray-800">وضعیت API ها</h3>
                        <button className="text-xs text-blue-600 hover:text-blue-800">بررسی مجدد</button>
                    </div>
                    <div className="p-0">
                        <table className="w-full text-right">
                            <tbody className="divide-y divide-gray-100">
                                <tr className="group hover:bg-gray-50">
                                    <td className="p-4 font-medium text-gray-700">Authentication Service</td>
                                    <td className="p-4 text-left"><span className="text-emerald-600 bg-emerald-50 px-2 py-1 rounded text-xs">Operational</span></td>
                                </tr>
                                <tr className="group hover:bg-gray-50">
                                    <td className="p-4 font-medium text-gray-700">Project Management</td>
                                    <td className="p-4 text-left"><span className="text-emerald-600 bg-emerald-50 px-2 py-1 rounded text-xs">Operational</span></td>
                                </tr>
                                <tr className="group hover:bg-gray-50">
                                    <td className="p-4 font-medium text-gray-700">Payment Gateway</td>
                                    <td className="p-4 text-left"><span className="text-emerald-600 bg-emerald-50 px-2 py-1 rounded text-xs">Operational</span></td>
                                </tr>
                                <tr className="group hover:bg-gray-50">
                                    <td className="p-4 font-medium text-gray-700">Notification Service</td>
                                    <td className="p-4 text-left"><span className="text-amber-600 bg-amber-50 px-2 py-1 rounded text-xs">Degraded Performance</span></td>
                                </tr>
                                <tr className="group hover:bg-gray-50">
                                    <td className="p-4 font-medium text-gray-700">File Storage</td>
                                    <td className="p-4 text-left"><span className="text-emerald-600 bg-emerald-50 px-2 py-1 rounded text-xs">Operational</span></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
