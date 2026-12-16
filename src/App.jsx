import { preventLoss, unsaved } from './store/unsaved.js';
import React, { lazy, Suspense, useState, useEffect } from 'react';
import ConstructionPanel from './components/ui/ConstructionPanel.jsx';
import AuthPage from './components/auth/AuthPage.jsx';
import ProfilePage from './components/auth/ProfilePage.jsx';
import ProjectDashboard from './components/project/ProjectDashboard.jsx';
// Đường dẫn chính xác theo cấu trúc thư mục thực tế của bạn (có dấu cách)
import ProjectMemberPage from './components/project members/ProjectMemberPage.jsx'; 
import useAuthStore from './store/useAuthStore.js';
import useProjectStore from './store/useProjectStore.js';
import useConstructionStore from './store/useConstructionStore.js';
import { LogOut, User as UserIcon, Briefcase, LayoutGrid, Box } from 'lucide-react';
import { rememberWorkspace, restoreWorkspace } from './store/workspace.js';
import './App.css';

const MainCanvas = lazy(() => import('./components/canvas/MainCanvas.jsx'));

/**
 * App Component - Hệ thống điều phối luồng Digital Twin hoàn chỉnh.
 * Đã sửa lỗi giao diện Canvas nhỏ, lỗi vòng lặp render và phân tách luồng nghiệp vụ.
 */
function App() {
  const { isAuthenticated, user } = useAuthStore();
  return isAuthenticated
    ? <Workspace key={user?.id} userId={user?.id} />
    : <AuthPage />;
}

function Workspace({ userId }) {
  const { logout } = useAuthStore();
  const { selectProject, resetProjects } = useProjectStore();
  const { fetchElements } = useConstructionStore();
  const [initial] = useState(() => restoreWorkspace(userId));
  const [currentView, setCurrentView] = useState(initial.view);
  const [project, setProject] = useState(initial.project);

  useEffect(() => {
    rememberWorkspace(userId, currentView, project);
  }, [userId, currentView, project]);

  useEffect(() => {
    if (currentView === 'editor' && project?.id) {
      selectProject(project);
      fetchElements(project.id);
    }
  }, [currentView, project, selectProject, fetchElements]);

  useEffect(() => {
    if (currentView !== 'editor') return;
    const guard = event => preventLoss(event, useConstructionStore.getState().elements);
    window.addEventListener('beforeunload', guard);
    return () => window.removeEventListener('beforeunload', guard);
  }, [currentView]);

  const mayLeave = () => currentView !== 'editor' ||
    !unsaved(useConstructionStore.getState().elements).length ||
    window.confirm('Một số thay đổi chưa được lưu. Bạn có muốn rời trình chỉnh sửa?');
  const leave = view => {
    if (mayLeave()) setCurrentView(view);
  };
  const handleLogout = () => {
    if (!mayLeave()) return;
    rememberWorkspace(null);
    resetProjects();
    logout();
  };

  const handleGoToEditor = (selected) => {
    setProject(selected);
    setCurrentView('editor');
  };

  const handleGoToMembers = (selected) => {
    setProject(selected);
    setCurrentView('members');
  };

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      width: '100vw', 
      height: '100vh', 
      background: '#0f172a', 
      fontFamily: "'Inter', sans-serif",
      overflow: 'hidden' 
    }}>
      
      {/* --- THANH ĐIỀU HƯỚNG (HEADER) - CỐ ĐỊNH 70PX --- */}
      <header style={{ 
        height: '70px', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        padding: '0 30px', 
        zIndex: 1001, 
        background: (currentView === 'editor' || currentView === 'members') ? 'rgba(15, 23, 42, 0.8)' : 'transparent', 
        backdropFilter: (currentView === 'editor' || currentView === 'members') ? 'blur(10px)' : 'none', 
        borderBottom: (currentView === 'editor' || currentView === 'members') ? '1px solid rgba(255,255,255,0.05)' : 'none',
        flexShrink: 0
      }}>
        {/* Bên trái: Logo thương hiệu */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} onClick={() => leave('projects')}>
          <div style={{ 
            width: '36px', height: '36px', background: '#3b82f6', borderRadius: '10px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white'
          }}>
            <Box size={20} />
          </div>
          <div style={{ fontWeight: '800', fontSize: '18px', color: '#fff', letterSpacing: '0.5px' }}>
            WISDOM <span style={{ color: '#3b82f6' }}>DT</span>
          </div>
        </div>

        {/* Giữa: Thông tin ngữ cảnh (Breadcrumb hiển thị tên Project) */}
        {(currentView === 'editor' || currentView === 'members') && (
          <div style={{ 
            background: 'rgba(255,255,255,0.05)', 
            padding: '6px 16px', 
            borderRadius: '20px', 
            fontSize: '12px', 
            color: '#94a3b8', 
            border: '1px solid rgba(255,255,255,0.1)' 
          }}>
            {currentView === 'members' ? 'Quản lý nhân sự: ' : 'Thiết kế 3D: '}
            <span style={{ color: '#fff', fontWeight: '700' }}>
                {project?.name}
            </span>
          </div>
        )}

        {/* Bên phải: Menu điều hướng đối xứng */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '8px', 
          background: 'rgba(30, 41, 59, 0.6)', 
          padding: '6px', 
          borderRadius: '14px', 
          border: '1px solid rgba(255,255,255,0.1)' 
        }}>
          <button 
            onClick={() => leave('projects')}
            title="Dự án" 
            style={{ 
              width: '36px', height: '36px', 
              background: currentView === 'projects' ? '#3b82f6' : 'transparent', 
              borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', 
              color: 'white', border: 'none', cursor: 'pointer', transition: '0.2s' 
            }}
          >
            <Briefcase size={18} />
          </button>
          
          <button 
            onClick={() => leave('profile')}
            title="Hồ sơ cá nhân" 
            style={{ 
              width: '36px', height: '36px', 
              background: currentView === 'profile' ? '#3b82f6' : 'transparent', 
              borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', 
              color: 'white', border: 'none', cursor: 'pointer', transition: '0.2s' 
            }}
          >
            <UserIcon size={18} />
          </button>

          <div style={{ width: '1px', height: '20px', background: 'rgba(255,255,255,0.1)', margin: '0 4px' }} />

          <button 
            onClick={handleLogout}
            style={{ 
              background: 'transparent', border: 'none', color: '#f87171', 
              cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '8px',
              borderRadius: '10px'
            }}
            title="Đăng xuất"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>

      {/* --- VÙNG NỘI DUNG CHÍNH (CHIẾM TOÀN BỘ PHẦN CÒN LẠI) --- */}
      <main style={{ 
        flex: 1, 
        width: '100%', 
        position: 'relative',
        display: 'flex',
        overflow: 'hidden'
      }}>
        
        {/* TRANG 1: DASHBOARD DỰ ÁN */}
        {currentView === 'projects' && (
          <div style={{ width: '100%', height: '100%', overflowY: 'auto' }}>
             <ProjectDashboard 
                onEnterProject={handleGoToEditor} 
                onManageMembers={handleGoToMembers} 
             />
          </div>
        )}

        {/* TRANG 2: QUẢN LÝ THÀNH VIÊN (Project Member Service) */}
        {currentView === 'members' && (
          <div style={{ width: '100%', height: '100%', overflowY: 'auto' }}>
            <ProjectMemberPage 
              project={project}
              onBack={() => leave('projects')}
              onEnterEditor={handleGoToEditor}
            />
          </div>
        )}
        
        {/* TRANG 3: HỒ SƠ CÁ NHÂN (Auth Service Profile) */}
        {currentView === 'profile' && (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ProfilePage onBack={() => leave('projects')} />
          </div>
        )}
        
        {/* TRANG 4: TRÌNH THIẾT KẾ 3D (Element & Element Detail Service) */}
        {currentView === 'editor' && (
          <div style={{ 
            display: 'flex', 
            width: '100%', 
            height: '100%',
            background: '#020617'
          }}>
            {/* SỬA LỖI: Canvas chiếm full không gian còn lại */}
            <div style={{ flex: 1, position: 'relative', height: '100%' }}>
              <Suspense fallback={
                <div role="status" style={{ color: '#cbd5e1', padding: 24 }}>
                  Đang tải không gian 3D…
                </div>
              }>
                <MainCanvas />
              </Suspense>
            </div>
            
            {/* Sidebar thuộc tính bên phải (320px) */}
            <ConstructionPanel />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
