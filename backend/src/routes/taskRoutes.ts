import { Router } from 'express';
import { TaskController } from '../controllers/taskController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { validate } from '../middlewares/validateMiddleware';
import { createTaskSchema, updateTaskSchema, createRetroactiveTaskSchema } from '../schemas/taskSchema';

const router = Router();
const taskController = new TaskController();

// Apply auth middleware to all routes
router.use(authMiddleware);

/**
 * @swagger
 * tags:
 *   name: Tarefas
 *   description: Gerenciamento de tarefas e cronômetro
 */

/**
 * @swagger
 * /tasks:
 *   post:
 *     summary: Cria uma nova tarefa
 *     tags: [Tarefas]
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
 *                 example: "Design Mockups"
 *               description:
 *                 type: string
 *                 example: "Create Figma mockups for homepage."
 *               projectId:
 *                 type: string
 *                 example: "cm3t5z7j00000vj0j2n5n5n5n"
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high]
 *                 example: "high"
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *                 example: "2024-05-25T18:00:00.000Z"
 *     responses:
 *       201:
 *         description: Tarefa criada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   example: "cm3t5z7j00000vj0j2n5n5n5n"
 *                 title:
 *                   type: string
 *                   example: "Design Mockups"
 *                 status:
 *                   type: string
 *                   example: "PENDING"
 *                 priority:
 *                   type: string
 *                   example: "high"
 *                 projectId:
 *                   type: string
 *                   example: "cm3t5z7j00000vj0j2n5n5n5n"
 *       400:
 *         description: Dados inválidos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Title is required"
 *       401:
 *         description: Não autenticado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Unauthorized"
 *       404:
 *         description: Projeto não encontrado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Project not found"
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Internal server error"
 */
router.post('/', validate(createTaskSchema), taskController.create);

/**
 * @swagger
 * /tasks:
 *   get:
 *     summary: Lista tarefas com filtros opcionais
 *     tags: [Tarefas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: Filtrar por ID do usuário
 *       - in: query
 *         name: projectId
 *         schema:
 *           type: string
 *         description: Filtrar por ID do projeto
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *         description: Filtrar por status (pending, completed)
 *     responses:
 *       200:
 *         description: Lista de tarefas
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                     example: "cm3t5z7j00000vj0j2n5n5n5n"
 *                   title:
 *                     type: string
 *                     example: "Design Mockups"
 *                   status:
 *                     type: string
 *                     example: "IN_PROGRESS"
 *                   priority:
 *                     type: string
 *                     example: "high"
 *       401:
 *         description: Não autenticado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Unauthorized"
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Internal server error"
 */
/**
 * @swagger
 * /tasks/active:
 *   get:
 *     summary: Busca a tarefa ativa do usuário
 *     tags: [Tarefas]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Tarefa ativa encontrada
 *       204:
 *         description: Nenhuma tarefa ativa
 */
router.get('/active', taskController.getActiveTask);

router.get('/', taskController.getAll);

/**
 * @swagger
 * /tasks/{id}:
 *   get:
 *     summary: Busca uma tarefa pelo ID
 *     tags: [Tarefas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID da tarefa
 *     responses:
 *       200:
 *         description: Detalhes da tarefa
 *       401:
 *         description: Não autenticado
 *       404:
 *         description: Tarefa não encontrada
 */
router.get('/:id', taskController.getOne);

/**
 * @swagger
 * /tasks/{id}:
 *   put:
 *     summary: Atualiza uma tarefa
 *     tags: [Tarefas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID da tarefa
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *               priority:
 *                 type: string
 *     responses:
 *       200:
 *         description: Tarefa atualizada
 *       401:
 *         description: Não autenticado
 *       404:
 *         description: Tarefa não encontrada
 */
router.put('/:id', validate(updateTaskSchema), taskController.update);

/**
 * @swagger
 * /tasks/{id}:
 *   delete:
 *     summary: Remove uma tarefa
 *     tags: [Tarefas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID da tarefa
 *     responses:
 *       204:
 *         description: Tarefa removida com sucesso
 *       401:
 *         description: Não autenticado
 *       404:
 *         description: Tarefa não encontrada
 */
router.delete('/:id', taskController.delete);

/**
 * @swagger
 * /tasks/{id}/start:
 *   post:
 *     summary: Inicia o cronômetro da tarefa
 *     tags: [Tarefas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID da tarefa
 *     responses:
 *       200:
 *         description: Cronômetro iniciado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Timer started"
 *                 task:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: "cm3t5z7j00000vj0j2n5n5n5n"
 *                     startTime:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-05-21T14:30:00.000Z"
 *       400:
 *         description: Cronômetro já está rodando
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Timer is already running"
 *       401:
 *         description: Não autenticado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Unauthorized"
 *       404:
 *         description: Tarefa não encontrada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Task not found"
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Internal server error"
 */
router.post('/:id/start', taskController.startTimer);

/**
 * @swagger
 * /tasks/{id}/stop:
 *   post:
 *     summary: Para o cronômetro da tarefa e atualiza a duração
 *     tags: [Tarefas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID da tarefa
 *     responses:
 *       200:
 *         description: Cronômetro parado
 *       400:
 *         description: Cronômetro não estava rodando
 *       401:
 *         description: Não autenticado
 *       404:
 *         description: Tarefa não encontrada
 */
router.post('/:id/stop', taskController.stopTimer);

/**
 * @swagger
 * /tasks/retroactive:
 *   post:
 *     summary: Criar uma tarefa retroativa (já concluída)
 *     tags: [Tarefas]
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
 *               - userId
 *               - targetDate
 *               - duration
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               projectId:
 *                 type: string
 *               targetDate:
 *                 type: string
 *                 format: date-time
 *                 description: Data da tarefa (ISO 8601)
 *               duration:
 *                 type: integer
 *                 description: Duração em minutos
 *     responses:
 *       201:
 *         description: Tarefa retroativa criada com sucesso
 *       400:
 *         description: Erro de validação ou limite diário excedido
 */
router.post('/retroactive', validate(createRetroactiveTaskSchema), taskController.createRetroactive);

export default router;
