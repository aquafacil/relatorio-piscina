"use client";

import { useState } from "react";

export default function Page() {
  const [form, setForm] = useState({
    condominio: "",
    responsavel: "",
    data: "",
    cloro: "",
    ph: "",
    alcalinidade: "",
    temperatura: "",
    observacoes: "",
    produtos: {
      "Cloro granulado": { feito: false, dosagem: "" },
      "Elevador de pH": { feito: false, dosagem: "" },
      "Redutor de pH": { feito: false, dosagem: "" },
      Algicida: { feito: false, dosagem: "" },
      Clarificante: { feito: false, dosagem: "" },
    },
    outroAplicado: false,
    outraDosagem: "",
  });

  function updateProduto(nome, campo, valor) {
    setForm({
      ...form,
      produtos: {
        ...form.produtos,
        [nome]: {
          ...form.produtos[nome],
          [campo]: valor,
        },
      },
    });
  }

  async function gerarPDF() {
    const res = await fetch("/api/gerar-pdf", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      alert("Erro ao gerar PDF");
      return;
    }

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    window.open(url);
  }

  return (
    <div style={page}>
      {/* LOGO */}
      <img
        src="/logo.png"
        alt="Logo"
        style={{ width: 140, marginBottom: 20 }}
      />

      <h1 style={title}>Relatório controle piscina</h1>

      {/* DADOS GERAIS */}
      <div style={card}>
        <div style={grid2}>
          <Input label="Condomínio" value={form.condominio} onChange={(v) => setForm({ ...form, condominio: v })} />
          <Input label="Responsável" value={form.responsavel} onChange={(v) => setForm({ ...form, responsavel: v })} />
          <Input type="date" label="Data" value={form.data} onChange={(v) => setForm({ ...form, data: v })} />
        </div>
      </div>

      {/* PARÂMETROS */}
      <div style={card}>
        <h3 style={section}>Parâmetros da Piscina</h3>
        <div style={grid2}>
          <Input label="Cloro (ppm)" value={form.cloro} onChange={(v) => setForm({ ...form, cloro: v })} />
          <Input label="pH" value={form.ph} onChange={(v) => setForm({ ...form, ph: v })} />
          <Input label="Alcalinidade (ppm)" value={form.alcalinidade} onChange={(v) => setForm({ ...form, alcalinidade: v })} />
          <Input label="Temperatura" value={form.temperatura} onChange={(v) => setForm({ ...form, temperatura: v })} />
        </div>
      </div>

      {/* PRODUTOS */}
      <div style={card}>
        <h3 style={section}>Produtos Aplicados</h3>

        {Object.keys(form.produtos).map((nome) => (
          <div key={nome} style={produtoLinha}>
            <input
              type="checkbox"
              checked={form.produtos[nome].feito}
              onChange={(e) => updateProduto(nome, "feito", e.target.checked)}
            />
            <span style={{ flex: 1 }}>{nome}</span>
            <input
              style={input}
              placeholder="Dosagem"
              disabled={!form.produtos[nome].feito}
              onChange={(e) => updateProduto(nome, "dosagem", e.target.value)}
            />
          </div>
        ))}

        {/* OUTROS */}
        <div style={produtoLinha}>
          <input
            type="checkbox"
            onChange={(e) =>
              setForm({ ...form, outroAplicado: e.target.checked })
            }
          />
          <span style={{ flex: 1 }}>
            Outros (informar nome nas observações)
          </span>
          <input
            style={input}
            placeholder="Dosagem"
            onChange={(e) =>
              setForm({ ...form, outraDosagem: e.target.value })
            }
          />
        </div>
      </div>

      {/* OBSERVAÇÕES */}
      <div style={card}>
        <h3 style={section}>Observações</h3>
        <textarea
          style={textarea}
          value={form.observacoes}
          onChange={(e) =>
            setForm({ ...form, observacoes: e.target.value })
          }
        />
      </div>

      {/* BOTÃO */}
      <button style={button} onClick={gerarPDF}>
        Gerar PDF
      </button>
    </div>
  );
}

/* COMPONENTES */
function Input({ label, value, onChange, type = "text" }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <label style={labelStyle}>{label}</label>
      <input
        type={type}
        value={value}
        style={input}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

/* ESTILOS */
const page = {
  maxWidth: 900,
  margin: "40px auto",
  fontFamily: "Arial, sans-serif",
};

const title = {
  marginBottom: 30,
};

const card = {
  background: "#fff",
  padding: 20,
  borderRadius: 10,
  marginBottom: 20,
  boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
};

const section = {
  marginBottom: 15,
};

const grid2 = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: 15,
};

const produtoLinha = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  marginBottom: 10,
};

const input = {
  padding: 10,
  borderRadius: 6,
  border: "1px solid #ccc",
};

const textarea = {
  width: "100%",
  minHeight: 100,
  padding: 10,
  borderRadius: 6,
  border: "1px solid #ccc",
};

const labelStyle = {
  fontSize: 14,
  marginBottom: 4,
};

const button = {
  background: "#1a8f3a",
  color: "#fff",
  padding: "14px 30px",
  border: "none",
  borderRadius: 8,
  fontSize: 16,
  cursor: "pointer",
};