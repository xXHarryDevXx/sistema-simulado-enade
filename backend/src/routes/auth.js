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

  const emailTratado = String(email).trim().toLowerCase();
  const senhaTratada = String(senha).trim();
  const nomeTratado = String(nome).trim();

  try {
    const [[usuarioExiste]] = await pool.query('SELECT id FROM usuarios WHERE email = ?', [emailTratado]);
    if (usuarioExiste) {
      return res.status(400).json({ erro: 'Este e-mail já está cadastrado.' });
    }

    // Gera o Hash limpo
    const senhaHash = await bcrypt.hash(senhaTratada, 10);

    const [result] = await pool.query(
      'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)',
      [nomeTratado, emailTratado, senhaHash]
    );

    const token = jwt.sign(
      { id: result.insertId, nome: nomeTratado, email: emailTratado },
      process.env.JWT_SECRET || 'secret_key',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      mensagem: 'Usuário cadastrado com sucesso!',
      token,
      usuario: { id: result.insertId, nome: nomeTratado, email: emailTratado }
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

  const emailTratado = String(email).trim().toLowerCase();
  const senhaTratada = String(senha).trim();

  try {
    const [[usuario]] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [emailTratado]);

    console.log('\n=== LOG DETALHADO DO LOGIN ===');
    console.log('Email buscado:', emailTratado);
    console.log('Usuário retornado do MySQL:', usuario ? `ID ${usuario.id} (${usuario.email})` : 'Nenhum');

    if (!usuario) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
    }

    console.log('Hash gravado no Banco:', usuario.senha);
    console.log('Comprimento do Hash:', usuario.senha ? usuario.senha.length : 0);

    const senhaValida = await bcrypt.compare(senhaTratada, usuario.senha);
    console.log('Senha informada no login:', senhaTratada);
    console.log('Resultado bcrypt.compare():', senhaValida);
    console.log('===============================\n');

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
 */
router.put('/perfil', autenticarToken, async (req, res) => {
  const { nome, email } = req.body;
  const usuarioId = req.usuario.id;

  if (!nome || !email) {
    return res.status(400).json({ erro: 'Nome e e-mail são obrigatórios.' });
  }

  const emailTratado = String(email).trim().toLowerCase();
  const nomeTratado = String(nome).trim();

  try {
    const [[emailExiste]] = await pool.query(
      'SELECT id FROM usuarios WHERE email = ? AND id != ?',
      [emailTratado, usuarioId]
    );

    if (emailExiste) {
      return res.status(400).json({ erro: 'Este e-mail já está em uso por outra conta.' });
    }

    await pool.query(
      'UPDATE usuarios SET nome = ?, email = ? WHERE id = ?',
      [nomeTratado, emailTratado, usuarioId]
    );

    const novoToken = jwt.sign(
      { id: usuarioId, nome: nomeTratado, email: emailTratado },
      process.env.JWT_SECRET || 'secret_key',
      { expiresIn: '7d' }
    );

    res.json({
      mensagem: 'Perfil atualizado com sucesso!',
      token: novoToken,
      usuario: { id: usuarioId, nome: nomeTratado, email: emailTratado }
    });

  } catch (error) {
    console.error('Erro ao atualizar perfil:', error);
    res.status(500).json({ erro: 'Erro ao atualizar dados do perfil.' });
  }
});

/**
 * DELETE /api/auth/perfil
 */
router.delete('/perfil', autenticarToken, async (req, res) => {
  const usuarioId = req.usuario.id;

  try {
    await pool.query('UPDATE simulados SET usuario_id = NULL WHERE usuario_id = ?', [usuarioId]);
    await pool.query('DELETE FROM usuarios WHERE id = ?', [usuarioId]);

    res.json({ mensagem: 'Conta excluída com sucesso.' });

  } catch (error) {
    console.error('Erro ao excluir conta:', error);
    res.status(500).json({ erro: 'Erro ao excluir conta.' });
  }
});

export default router;