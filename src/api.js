const express = require("express");
const bankService = require("./bankService");
const app = express();

app.use(express.json());

app.post("/transfer", (req, res) => {
  try {
    const { senderId, receiverId, amount } = req.body;

    if (!senderId || !receiverId || amount === undefined || amount === null) {
      return res.status(400).json({
        error: "Dados incompletos (senderId, receiverId ou amount faltando)",
      });
    }

    const result = bankService.transfer(senderId, receiverId, amount);

    res.status(200).json(result);
  } catch (error) {
    const businessErrors = [
      "Saldo insuficiente para a transferência.",
      "Usuário não encontrado",
      "O valor da transferência deve ser positivo.",
    ];

    if (businessErrors.includes(error.message)) {
      return res.status(400).json({ error: error.message });
    }

    console.error("Erro interno:", error);
    res.status(500).json({ error: "Erro interno do servidor." });
  }
});

module.exports = app;
