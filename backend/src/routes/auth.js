import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import { autenticarToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

/**
 * POST /api/auth/cadastro
 */
router.post('/cadastro', async (req, res) => {
  const { nome, email, senha } = req.body;

  if (!nome || !email || !senha) {
    return res.status(400).json({ erro: 'Preencha todos os campos.' });
  }

  try {
    const [[usuarioExiste]] = await pool.query('SELECT id FROM usuarios WHERE email = ?', [email]);
    if (usuarioExiste) {
      return res.status(400).json({ erro: 'Este e-mail já está cadastrado.' });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const [result] = await pool.query(
      'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)',
      [nome, email, senhaHash]
    );

    const token = jwt.sign(
      { id: result.insertId, nome, email },
      process.env.JWT_SECRET || 'secret_key',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      mensagem: 'Usuário cadastrado com sucesso!',
      token,
      usuario: { id: result.insertId, nome, email }
    });

  } catch (error) {
    console.error('Erro no cadastro:', error);
    res.status(500).json({ erro: 'Erro ao cadastrar usuário.' });
  }
});

/**
 * POST /api/auth/login
 */
router.post('/login', async (req, res) => {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).json({ erro: 'Informe e-mail e senha.' });
  }

  try {
    const [[usuario]] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);

    if (!usuario) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha);
    if (!senhaValida) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
    }

    const token = jwt.sign(
      { id: usuario.id, nome: usuario.nome, email: usuario.email },
      process.env.JWT_SECRET || 'secret_key',
      { expiresIn: '7d' }
    );

    res.json({
      mensagem: 'Login realizado com sucesso!',
      token,
      usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email }
    });

  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ erro: 'Erro ao realizar login.' });
  }
});

/**
 * PUT /api/auth/perfil
 * Atualiza o nome e/ou e-mail do usuário logado
 */
router.put('/perfil', autenticarToken, async (req, res) => {
  const { nome, email } = req.body;
  const usuarioId = req.usuario.id;

  if (!nome || !email) {
    return res.status(400).json({ erro: 'Nome e e-mail são obrigatórios.' });
  }

  try {
    // Verifica se o novo e-mail já está em uso por outro usuário
    const [[emailExiste]] = await pool.query(
      'SELECT id FROM usuarios WHERE email = ? AND id != ?',
      [email, usuarioId]
    );

    if (emailExiste) {
      return res.status(400).json({ erro: 'Este e-mail já está em uso por outra conta.' });
    }

    await pool.query(
      'UPDATE usuarios SET nome = ?, email = ? WHERE id = ?',
      [nome, email, usuarioId]
    );

    // Gera um novo token com os dados atualizados
    const novoToken = jwt.sign(
      { id: usuarioId, nome, email },
      process.env.JWT_SECRET || 'secret_key',
      { expiresIn: '7d' }
    );

    res.json({
      mensagem: 'Perfil atualizado com sucesso!',
      token: novoToken,
      usuario: { id: usuarioId, nome, email }
    });

  } catch (error) {
    console.error('Erro ao atualizar perfil:', error);
    res.status(500).json({ erro: 'Erro ao atualizar dados do perfil.' });
  }
});

/**
 * DELETE /api/auth/perfil
 * Remove a conta do usuário e desvincula seus simulados
 */
router.delete('/perfil', autenticarToken, async (req, res) => {
  const usuarioId = req.usuario.id;

  try {
    // 1. Define usuario_id como NULL nos simulados realizados por este usuário
    await pool.query('UPDATE simulados SET usuario_id = NULL WHERE usuario_id = ?', [usuarioId]);

    // 2. Apaga a conta do usuário
    await pool.query('DELETE FROM usuarios WHERE id = ?', [usuarioId]);

    res.json({ mensagem: 'Conta excluída com sucesso.' });

  } catch (error) {
    console.error('Erro ao excluir conta:', error);
    res.status(500).json({ erro: 'Erro ao excluir conta.' });
  }
});

export default router;