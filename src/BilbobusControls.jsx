import React from 'react';

export function AccountActions({admin,localDemo,onReader,onUsers,onHazards,onPassword,onLogout}) {
  return <div className="account-actions">
    {onReader&&<button onClick={onReader}>Vista de recorridos</button>}
    <details className="action-menu">
      <summary>{admin?'Administración':'Mi cuenta'} <span aria-hidden="true">⌄</span></summary>
      <div>
        {admin&&<button onClick={onUsers}>Usuarios y accesos</button>}
        {admin&&<button onClick={onHazards}>Puntos conflictivos</button>}
        {!localDemo&&<button onClick={onPassword}>Cambiar contraseña</button>}
        {!localDemo&&<button onClick={onLogout}>Cerrar sesión</button>}
      </div>
    </details>
  </div>;
}

export function PlaybackActions({admin,canExport,exporting,onExport,onRestart,playbackRate,onPlaybackRate,demoMode,onSimulation}) {
  return <div className="demo-controls">
    {admin&&<button className="export-button" disabled={exporting||!canExport} onClick={onExport}>↓ Exportar MP4</button>}
    <details className="action-menu playback-menu">
      <summary>Opciones <span aria-hidden="true">⌄</span></summary>
      <div>
        <button onClick={onRestart}>↺ Reiniciar recorrido</button>
        <label>Velocidad
          <select aria-label="Velocidad de reproducción" value={playbackRate} onChange={event=>onPlaybackRate(Number(event.target.value))}>
            <option value="0.5">0,5×</option><option value="1">1×</option><option value="2">2×</option>
          </select>
        </label>
        {!demoMode&&<button onClick={onSimulation}>Volver a la simulación</button>}
      </div>
    </details>
    <span><i/> Tramo recorrido</span>
  </div>;
}
