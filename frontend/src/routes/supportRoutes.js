import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

// Layouts
import SupportLayout from '../layouts/SupportLayout';

// Pages
import ChatPage from '../pages/support/ChatPage';
import TicketsPage from '../pages/support/TicketsPage';
import NewTicketPage from '../pages/support/NewTicketPage';
import TicketDetailPage from '../pages/support/TicketDetailPage';
import FaqPage from '../pages/support/faq/FaqPage';
import ExpertsPage from '../pages/support/ExpertsPage';
import ExpertDetailPage from '../pages/support/ExpertDetailPage';
import SupportHome from '../pages/support/SupportHome';

const SupportRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<SupportLayout />}>
        <Route index element={<SupportHome />} />
        
        {/* Chat Routes */}
        <Route path="chat" element={<ChatPage />} />
        <Route path="chat/:chatId" element={<ChatPage />} />
        
        {/* Ticket Routes */}
        <Route path="tickets" element={<TicketsPage />}>
          <Route index element={null} />
          <Route path="new" element={<NewTicketPage />} />
          <Route path=":ticketId" element={<TicketDetailPage />} />
        </Route>
        
        {/* FAQ Routes */}
        <Route path="faq" element={<FaqPage />} />
        
        {/* Expert Routes */}
        <Route path="experts" element={<ExpertsPage />} />
        <Route path="experts/:expertId" element={<ExpertDetailPage />} />
        
        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/support" replace />} />
      </Route>
    </Routes>
  );
};

export default SupportRoutes;
