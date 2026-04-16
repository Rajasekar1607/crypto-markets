import React from 'react';
import { useResponsive } from '../hooks/useResponsive';

// Define view components
const MobileView: React.FC = () => <div>Mobile View</div>;
const TableView: React.FC = () => <div>Tablet View</div>;
const DesktopView: React.FC = () => <div>Desktop View</div>;

const Responsive: React.FC = () => {
  const { isMobile, isTablet, isDesktop } = useResponsive();

  return (
    <div>
      {isMobile && <MobileView />}
      {isTablet && <TableView />}
      {isDesktop && <DesktopView />}
    </div>
  );
};

export default Responsive;