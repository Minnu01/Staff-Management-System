import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';

import Home from "./components/Home";
import Login from "./components/Login";

import Navbar from "./components/Navbar.jsx"; 
import AdminNavbar from './components/Navbar/AdminNavbar';
import HRNavbar from './components/Navbar/HrNavbar';
import StaffNavbar from './components/Navbar/StaffNavbar';
import ManagementNavbar from "./components/Navbar/ManagementNavbar";
import TeamLeadNavbar from './components/Navbar/TeamLeadNavbar';

import AdminLayout from "./components/adminf/AdminLayout";

import AdminHome from "./components/adminf/adminhome";
import HRHome from "./components/hr/hrhome";
import StaffHome from "./components/staff/staffhome";
import ManagementHome from "./components/management/managementhome";
import TeamLeadHome from "./components/teamlead/teamleadhome";

import StaffDetails from "./components/adminf/staffdetails";
import StaffEdit from "./components/adminf/staffedit";
import LeaveApplication from "./components/staff/LeaveApplication";
import TeamLeadTeamStatus from "./components/teamlead/TeamLeadTeamStatus";
import TaskAssignment from './components/teamlead/taskassignment';
import StaffProfile from "./components/staff/StaffProfile";
import StaffTasks from "./components/staff/StaffTasks";
import LeaveApproval from "./components/hr/LeaveApproval";
import MyLeaveRequests from "./components/staff/MyLeaveRequests";
import MarkAttendance from "./components/staff/MarkAttendance";
import HrMarkPerformance from "./components/hr/HrMarkPerformance";
import StaffPerformance from "./components/staff/StaffPerformance";
import ManagementReports from "./components/management/ManagementReports.jsx";
import TeamLeadPerformanceReport from "./components/teamlead/TeamLeadPerformanceReport.jsx";
import TeamsOverview from "./components/management/TeamsOverview.jsx"; 
import ManagementHRRequestForm from "./components/management/ManagementHRRequestForm.jsx";
import HRRequestListView from "./components/hr/HRRequestListView.jsx";
import TeamLeadReportForm from "./components/teamlead/TeamLeadReportForm.jsx";

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<><Home /> <Navbar/></>} />
        <Route path="/login" element={<><Login /> <Navbar/></>} />

        {/* Admin Routes with AdminLayout */}
        <Route path="/adminhome" element={<AdminLayout><AdminHome /></AdminLayout>} />
        <Route path="/staffdetails" element={<AdminLayout><StaffDetails /></AdminLayout>} />
        <Route path="/staffedit/:id" element={<AdminLayout><StaffEdit /></AdminLayout>} />
        <Route path="/admin/leave-approval" element={<AdminLayout><LeaveApproval /></AdminLayout>} />

        {/* HR Routes */}
        <Route path="/hrhome" element={<><HRNavbar /><HRHome /></>} />
        <Route path="/hr/leave-approval" element={<><HRNavbar /><LeaveApproval /></>} />
        <Route path="/hr/mark-performance" element={<><HRNavbar/><HrMarkPerformance/></>} />
        <Route path="/hr/requests" element={<><HRNavbar/><HRRequestListView/></>} />

        {/* Staff Routes */}
        <Route path="/staffhome" element={<><StaffNavbar /><StaffHome /></>} />
        <Route path = "/staff/profile" element={<><StaffNavbar/><StaffProfile/></>}/>
        <Route path = "/staff/my-tasks" element={<><StaffNavbar/><StaffTasks/></>}/>
        <Route path="/staff/mark-attendance" element={<><StaffNavbar /><MarkAttendance /></>} />
        <Route path="/staff/my-performance" element={<><StaffNavbar /><StaffPerformance /></>} />
        <Route path="/staff/apply-leave" element={<><StaffNavbar /><LeaveApplication /></>} />
        <Route path="/staff/my-leave-requests" element={<><StaffNavbar /><MyLeaveRequests /></>} />

        {/* Management Routes */}
        <Route path="/managementhome" element={<><ManagementNavbar/><ManagementHome /></>} />
        <Route path="/management/reports" element={<><ManagementNavbar/><ManagementReports/></>} />
        <Route path="/management/teams-overview" element={<><ManagementNavbar/><TeamsOverview/></>} />
        <Route path="/management/hr-request" element={<><ManagementNavbar/><ManagementHRRequestForm/></>} /> 

        {/* Team Lead Routes */}
        <Route path="/teamleadhome" element={<><TeamLeadNavbar /><TeamLeadHome /></>} />
        <Route path="/teamlead/performance-report" element={<><TeamLeadNavbar /><TeamLeadPerformanceReport /></>} />
        <Route path="/teamlead/submit-report" element={<><TeamLeadNavbar/><TeamLeadReportForm /></>} />
        <Route path="/teamlead/taskassignment" element={<><TeamLeadNavbar/><TaskAssignment /></>} />
        <Route path="/teamlead/team-status" element={<><TeamLeadNavbar /><TeamLeadTeamStatus /></>} />
        
      </Routes>
    </Router> 
  );
}
export default App;
