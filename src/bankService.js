const users = [
  { id: 1, name: "Karina", balance: 1000 },
  { id: 2, name: "Joana", balance: 500 },
];

const bankService = {
  users: users,

  getBalance: (userId) => {
    const user = users.find((u) => u.id === userId);
    return user ? user.balance : null;
  },

  transfer: (senderId, receiverId, amount) => {
    if (amount <= 0) {
      throw new Error("O valor da transferência deve ser positivo.");
    }

    const sender = users.find((u) => u.id === senderId);
    const receiver = users.find((u) => u.id === receiverId);

    if (!sender || !receiver) {
      throw new Error("Usuário não encontrado");
    }

    if (sender.balance < amount) {
      throw new Error("Saldo insuficiente para a transferência.");
    }

    sender.balance -= amount;
    receiver.balance += amount;

    return {
      success: true,
      newSenderBalance: sender.balance,
      message: "Transferência realizada",
    };
  },
};

module.exports = bankService;
