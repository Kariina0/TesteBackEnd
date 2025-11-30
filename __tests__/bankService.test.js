const bankService = require("../src/bankService");

const initialUsers = [
  { id: 1, name: "Karina", balance: 1000 },
  { id: 2, name: "Joana", balance: 500 },
];

describe("bankService.transfer: Testes Unitários da Lógica de Transferência", () => {
  beforeEach(() => {
    bankService.users.length = 0;
    bankService.users.push(...JSON.parse(JSON.stringify(initialUsers)));
  }); // --- 1. CENÁRIO POSITIVO (Caminho Feliz) ---

  test("deve realizar a transferência e atualizar os saldos corretamente", () => {
    const amount = 200;
    const senderId = 1;
    const receiverId = 2;

    const result = bankService.transfer(senderId, receiverId, amount);

    expect(result.success).toBe(true);
    expect(result.newSenderBalance).toBe(800);

    expect(bankService.getBalance(receiverId)).toBe(700);
  }); // --- 2. CENÁRIO NEGATIVO (Saldo Insuficiente) ---

  test("deve lançar erro se o saldo for insuficiente e não alterar o estado (ACID)", () => {
    const senderId = 1;
    const amount = 1500;

    expect(() => {
      bankService.transfer(senderId, 2, amount);
    }).toThrow("Saldo insuficiente para a transferência.");
    expect(bankService.getBalance(senderId)).toBe(1000);
    expect(bankService.getBalance(2)).toBe(500);
  }); // --- 3. TESTE DE LIMITE (Valor Zero/Negativo) ---

  test("deve lançar erro ao tentar transferir valor zero", () => {
    expect(() => {
      bankService.transfer(1, 2, 0);
    }).toThrow("O valor da transferência deve ser positivo.");
  });

  test("deve lançar erro ao tentar transferir valor negativo", () => {
    expect(() => {
      bankService.transfer(1, 2, -10);
    }).toThrow("O valor da transferência deve ser positivo.");
  }); // --- 4. TESTE DE ENTRADA (Usuário Inexistente) ---

  test("deve lançar erro se o ID do remetente não for encontrado", () => {
    expect(() => {
      bankService.transfer(99, 2, 100);
    }).toThrow("Usuário não encontrado");
  });

  test("deve lançar erro se o ID do recebedor não for encontrado", () => {
    expect(() => {
      bankService.transfer(1, 99, 100);
    }).toThrow("Usuário não encontrado");
  });
});
