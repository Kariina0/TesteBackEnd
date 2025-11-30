const request = require("supertest");
const app = require("../src/api");
const bankService = require("../src/bankService");

const initialUsers = [
  { id: 1, name: "Karina", balance: 1000 },
  { id: 2, name: "Joana", balance: 500 },
];

describe("POST /transfer: Testes de Integração da API", () => {
  beforeEach(() => {
    bankService.users.length = 0;
    bankService.users.push(...JSON.parse(JSON.stringify(initialUsers)));
  }); // --- 1. CENÁRIO POSITIVO (Caminho Feliz) ---

  test("deve retornar 200 OK e realizar a transferência com sucesso", async () => {
    const response = await request(app).post("/transfer").send({
      senderId: 1,
      receiverId: 2,
      amount: 100,
    }); // Verificação da Resposta da API

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.newSenderBalance).toBe(900);

    expect(bankService.getBalance(1)).toBe(900);
    expect(bankService.getBalance(2)).toBe(600);
  }); // --- 2. FALHA DE ENTRADA (Dados Incompletos - Requisito da API) ---

  test("deve retornar 400 Bad Request se faltar o campo amount no JSON", async () => {
    const response = await request(app).post("/transfer").send({
      senderId: 1,
      receiverId: 2,
    });

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe(
      "Dados incompletos (senderId, receiverId ou amount faltando)"
    );
  }); // --- 3. CENÁRIO NEGATIVO (Saldo Insuficiente - Erro de Negócio) ---

  test("deve retornar 400 Bad Request se o saldo for insuficiente", async () => {
    const response = await request(app).post("/transfer").send({
      senderId: 1, // Saldo: 1000
      receiverId: 2,
      amount: 1500, // Maior que o saldo
    });

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe(
      "Saldo insuficiente para a transferência."
    );

    expect(bankService.getBalance(1)).toBe(1000);
    expect(bankService.getBalance(2)).toBe(500);
  }); // --- 4. TESTE DE LIMITE (Boundary: Zero) ---

  test("deve retornar 400 Bad Request ao tentar transferir zero", async () => {
    const response = await request(app).post("/transfer").send({
      senderId: 1,
      receiverId: 2,
      amount: 0,
    });

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe(
      "O valor da transferência deve ser positivo."
    );
  }); // --- 5. TESTE DE LIMITE (Boundary: Negativo) ---

  test("deve retornar 400 Bad Request ao tentar transferir valor negativo", async () => {
    const response = await request(app).post("/transfer").send({
      senderId: 1,
      receiverId: 2,
      amount: -100,
    });

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe(
      "O valor da transferência deve ser positivo."
    );
  }); // --- 6. TESTE DE ENTRADA (Input: Usuário Remetente Inexistente) ---

  test("deve retornar 400 Bad Request se o ID do remetente não existir", async () => {
    const response = await request(app).post("/transfer").send({
      senderId: 999, // ID inexistente
      receiverId: 2,
      amount: 100,
    });

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe("Usuário não encontrado");
  }); // --- 7. TESTE DE ENTRADA (Input: Usuário Destinatário Inexistente) ---

  test("deve retornar 400 Bad Request se o ID do destinatário não existir", async () => {
    const response = await request(app).post("/transfer").send({
      senderId: 1,
      receiverId: 888, // ID inexistente
      amount: 100,
    });

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe("Usuário não encontrado");
  });
});
