import { Router } from 'express';
import { getWorkspacePath, initWorkspace } from '../services/fileService.js';

const router = Router();

/**
 * GET /api/workspace
 * Get the current workspace path and configuration.
 */
router.get('/', async (req, res) => {
  try {
    const workspacePath = await getWorkspacePath();
    res.json({
      path: workspacePath,
      initialized: true,
    });
  } catch (err) {
    console.error('[Workspace] Error getting workspace:', err.message);
    res.json({
      path: null,
      initialized: false,
    });
  }
});

/**
 * POST /api/workspace/init
 * Initialize the workspace with an optional custom path.
 * Body: { path?: string }
 */
router.post('/init', async (req, res) => {
  try {
    const { path: customPath } = req.body;
    const workspacePath = await initWorkspace(customPath);
    res.json({
      path: workspacePath,
      initialized: true,
      message: 'Workspace initialized successfully',
    });
  } catch (err) {
    console.error('[Workspace] Error initializing workspace:', err.message);
    res.status(500).json({ error: 'Failed to initialize workspace' });
  }
});

export default router;
