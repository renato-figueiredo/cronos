import { Router } from 'express';
import { TaskTemplateController } from '../controllers/taskTemplateController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();
const taskTemplateController = new TaskTemplateController();

router.use(authMiddleware);

/**
 * @swagger
 * tags:
 *   name: Task Templates
 *   description: Gerenciamento de modelos de tarefas
 */

/**
 * @swagger
 * /task-templates:
 *   post:
 *     summary: Criar um novo modelo de tarefa
 *     tags: [Task Templates]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high]
 *               isFixedTime:
 *                 type: boolean
 *               fixedMinutes:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Modelo criado com sucesso
 */
router.post('/', taskTemplateController.createTemplate);

/**
 * @swagger
 * /task-templates:
 *   get:
 *     summary: Listar modelos de tarefas do usuário
 *     tags: [Task Templates]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de modelos
 */
router.get('/', taskTemplateController.getTemplates);

/**
 * @swagger
 * /task-templates/{id}:
 *   delete:
 *     summary: Excluir um modelo de tarefa
 *     tags: [Task Templates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Modelo excluído com sucesso
 */
router.delete('/:id', taskTemplateController.deleteTemplate);

/**
 * @swagger
 * /task-templates/{id}/use:
 *   post:
 *     summary: Criar uma tarefa a partir de um modelo
 *     tags: [Task Templates]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               workdayId:
 *                 type: string
 *                 description: ID do dia de trabalho (opcional)
 *     responses:
 *       201:
 *         description: Tarefa criada a partir do modelo
 */
router.post('/:id/use', taskTemplateController.useTemplate);

export default router;
