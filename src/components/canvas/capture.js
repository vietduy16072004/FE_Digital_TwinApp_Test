export function capture({ gl, scene, camera }, clean) {
  const hidden = [];
  try {
    if (clean) {
      scene.traverse(node => {
        if (node.visible && (node.userData?.guide || node.isBox3Helper ||
          node.isTransformControls || node.type === 'TransformControls' || node.type === 'Box3Helper')) {
          hidden.push(node);
          node.visible = false;
        }
      });
    }
    gl.render(scene, camera);
    return gl.domElement.toDataURL('image/png');
  } finally {
    for (const node of hidden) node.visible = true;
    gl.render(scene, camera);
  }
}
