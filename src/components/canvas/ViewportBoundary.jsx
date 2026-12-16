import { Component, createRef } from 'react';
import { monitorContext } from './context.js';

export default class ViewportBoundary extends Component {
  container = createRef();
  state = { failed: false, ready: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure();
  }

  componentDidMount() {
    // Capture non-bubbling WebGL events before mounting the renderer.
    this.release = monitorContext(this.container.current, () => {
      this.props.onFailure();
      this.setState({ failed: true });
    });
    this.restart();
  }

  componentWillUnmount() {
    this.release();
  }

  restart = () => {
    this.setState({ ready: true, failed: !window.WebGL2RenderingContext });
  };

  render() {
    return <div ref={this.container} style={{ height: '100%', width: '100%' }}>
      {this.state.failed ? (
        <section role="alert" style={{ position: 'absolute', inset: 0, zIndex: 5,
          display: 'grid', placeContent: 'center', padding: 24, color: 'white', background: '#0f172a' }}>
          <h3>Không thể hiển thị cảnh 3D</h3>
          <p>Kiểm tra WebGL 2 và tăng tốc phần cứng. Hãy thử lại mà không tải lại trang.</p>
          <p>Dữ liệu chỉnh sửa vẫn còn trong phiên hiện tại.</p>
          <button onClick={this.restart}>Khởi tạo lại khung vẽ</button>
        </section>
      ) : this.state.ready && this.props.children}
    </div>;
  }
}
