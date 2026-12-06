
import { useState } from "react";
import { AnimatedBackground, C, Footer, IfpeBadge, LogoPill } from "./ui";

interface AboutProps {
  onNavigate: () => void;
}

function Icon({ name, size = 22 }: { name: string; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  const paths: Record<string, React.ReactNode> = {
    science: <>
      <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3" />
      <path d="M8 15h8M9 12h6" />
    </>,
    users: <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>,
    trophy: <>
      <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z" />
      <path d="M7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4" />
    </>,
    heart: <>
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    </>,
    school: <>
      <path d="m3 10 9-7 9 7M5 9v11h14V9M9 20v-6h6v6" />
    </>,
    code: <>
      <path d="m8 17-5-5 5-5M16 7l5 5-5 5M14 4l-4 16" />
    </>,
    book: <>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
    </>,
    external: <>
      <path d="M14 3h7v7M10 14 21 3M19 13v7H4V5h7" />
    </>,
    activity: <>
      <path d="M3 12h4l3-9 4 18 3-9h4" />
    </>,
    check: <path d="m5 12 4 4L19 6" />,
  };

  return <svg {...common}>{paths[name] || paths.check}</svg>;
}

export default function About({ onNavigate }: AboutProps) {
  const [homeHovered, setHomeHovered] = useState(false);
  const [ctaHovered, setCtaHovered] = useState(false);

  const Card = ({ children }: { children: React.ReactNode }) => (
    <div style={{
      background: C.surface,
      border: `0.5px solid ${C.border}`,
      borderRadius: 8,
      padding: 22,
      marginBottom: 14,
    }}>
      {children}
    </div>
  );

  const H2 = ({ children, icon }: { children: React.ReactNode; icon?: string }) => (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
      {icon && <span style={{ color: C.green, display: "flex" }}><Icon name={icon} /></span>}
      <h2 style={{
        fontFamily: "'Inter', sans-serif",
        fontSize: 20,
        fontWeight: 500,
        color: C.textPrimary,
        margin: 0,
      }}>{children}</h2>
    </div>
  );

  const Body = ({ children }: { children: React.ReactNode }) => (
    <p style={{
      fontFamily: "'Inter', sans-serif",
      fontSize: 14,
      color: C.textSecondary,
      lineHeight: 1.7,
      margin: 0,
    }}>{children}</p>
  );

  const stats = [
    { number: "+1.000 Mil", label: "Pessoas impactadas com nossas ações", icon: "users" },
    { number: "1º lugar com Nota máxima", label: "Em sua criação através do edital do MEC nº4/2024", icon: "trophy" },
    { number: "8 artigos", label: "Publicados e apresentados em eventos", icon: "trophy" },
    { number: "R$ 180.000,00 Mil ", label: "Através de editais e pagamento de bolsas", icon: "trophy" },
  ];

  const applications = [
    { title: "Escolas públicas", description: "Dinâmicas educativas com estudantes da rede estadual e municipal.", icon: "school" },
    { title: "Comunidade de marisqueiras", description: "Atividades realizada durante curso de informática básica.", icon: "users" },
  ];

  return (
    <div style={{
      minHeight: "100vh",
      background: "transparent",
      display: "flex",
      flexDirection: "column",
      position: "relative",
      zIndex: 1,
    }}>
      <AnimatedBackground />

      <header style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "14px 24px",
        borderBottom: `0.5px solid ${C.border}`,
        position: "relative",
        zIndex: 2,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <button
            onClick={onNavigate}
            onMouseEnter={() => setHomeHovered(true)}
            onMouseLeave={() => setHomeHovered(false)}
            style={{ all: "unset", cursor: "pointer" }}
          >
            <LogoPill hovered={homeHovered} active={false} />
          </button>
          <span style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: 13,
            fontWeight: 500,
            color: C.green,
            background: C.surface,
            border: `0.5px solid ${C.border}`,
            borderRadius: 8,
            padding: "6px 14px",
          }}>Sobre</span>
        </div>
        <IfpeBadge />
      </header>

      <main style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "30px 24px 48px",
        overflowY: "auto",
        position: "relative",
        zIndex: 2,
      }}>
        <div style={{ width: "100%", maxWidth: 750 }}>

          {/* 1. SOBRE O SIMULADOR */}

          <Card>
            <H2 icon="science">O que é o Simulador?</H2>

            <Body>
              Desenvolvido pelo PET Conexão Periferia do IFPE – Campus Igarassu,
              com apoio da FACEPE (APQ-1299-1.03/25), o Simulador de Pandemias é um software
              educativo que utiliza a experimentação de cenários epidemiológicos
              para aproximar o conhecimento científico da população.
            </Body>

            <div style={{
              marginTop: 16,
              padding: "13px 16px",
              background: C.bg,
              borderLeft: `3px solid ${C.green}`,
              borderRadius: 5,
            }}>
              <p style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: 14,
                color: C.textPrimary,
                lineHeight: 1.6,
                margin: 0,
                fontWeight: 500,
              }}>
                Aqui, cada pessoa é protagonista: suas decisões permitem
                compreender como as medidas de prevenção podem transformar
                o resultado de uma pandemia.
              </p>
            </div>
          </Card>


          {/* 4. REAPLICABILIDADE */}

          <Card>
            <H2 icon="heart">Conhecimento que chega às pessoas</H2>

            <Body>
              Já foram realizadas cerca de 14 Oficinas de Simulação Pandemica.
            </Body>

            <div style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 10,
              marginTop: 16,
            }}>
              {applications.map((item) => (
                <div key={item.title} style={{
                  background: C.bg,
                  border: `0.5px solid ${C.border}`,
                  borderRadius: 7,
                  padding: 14,
                }}>
                  <div style={{ color: C.green, marginBottom: 10 }}>
                    <Icon name={item.icon} size={21} />
                  </div>
                  <div style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 13,
                    fontWeight: 600,
                    color: C.textPrimary,
                    marginBottom: 6,
                  }}>{item.title}</div>
                  <Body>{item.description}</Body>
                </div>
              ))}
            </div>
          </Card>

          {/* 5. MATURIDADE CIENTÍFICA */}

          <Card>
            <H2 icon="book">Ciência por trás da tecnologia</H2>

            <Body>
              O desenvolvimento e a manutenção do simulador contam com
              o apoio de uma equipe multidisciplinar, incluindo professores que atuam no ensino estadual e um professor do IFPE que é graduando em Medicina.
            </Body>
          </Card>

          {/* 6. CÓDIGO ABERTO */}

          <Card>
            <H2 icon="code">Um projeto aberto a todos</H2>

            <Body>
              O Simulador é um software de código aberto. Qualquer pessoa
              pode utilizá-lo, estudar seu funcionamento e modificar seu
              código para criar novas possibilidades.
            </Body>

            <div style={{
              marginTop: 15,
              display: "flex",
              alignItems: "center",
              gap: 8,
              color: C.green,
              fontSize: 13,
              fontFamily: "'Inter', sans-serif",
              fontWeight: 500,
            }}>
              <Icon name="check" size={17} />
              Tecnologia livre para compartilhar e aprimorar.
            </div>

            {/* Inserir o link real do repositório quando definido */}
          </Card>

                    {/* 2. QUEM SOMOS */}

          <Card>
            <H2 icon="users">Quem somos?</H2>

            <Body>
              Somos o <strong style={{ color: C.textPrimary }}>PET Conexão Periferia</strong>,
              primeiro grupo do Programa de Educação Tutorial do IFPE,
              vinculado ao curso de Sistemas para Internet do Campus Igarassu.
              Unimos tecnologia e ciência para combater a desinformação No Litoral Norte de Pernambuco, 
              colocando o público como protagonista.
            </Body>

            <div style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 10,
              marginTop: 16,
            }}>
              {/* Substitua os caminhos pelas fotografias do PET */}
              <img
                src="/images/equipe-pet.jpeg"
                alt="Equipe PET Conexão Periferia"
                style={{
                  width: "100%",
                  height: 200,
                  objectFit: "cover",
                  borderRadius: 6,
                  background: C.elevated,
                }}
              />
              <img
                src="/images/acoes-pet.jpeg"
                alt="Ações do PET Conexão Periferia"
                style={{
                  width: "100%",
                  height: 200,
                  objectFit: "cover",
                  borderRadius: 6,
                  background: C.elevated,
                }}
              />
            </div>
          </Card>

          {/* 3. CONQUISTAS E IMPACTO */}

          <Card>
            <H2 icon="trophy">Nossas conquistas</H2>

            <div style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 10,
            }}>
              {stats.map((item) => (
                <div key={item.label} style={{
                  background: C.bg,
                  border: `0.5px solid ${C.border}`,
                  borderRadius: 7,
                  padding: 16,
                }}>
                  <div style={{ color: C.green, marginBottom: 10 }}>
                    <Icon name={item.icon} size={20} />
                  </div>
                  <div style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 21,
                    fontWeight: 600,
                    color: C.textPrimary,
                    marginBottom: 5,
                  }}>{item.number}</div>
                  <div style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 12,
                    color: C.textSecondary,
                  }}>{item.label}</div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 18 }}>
              {/* <Body>
              </Body> */}
            </div>
          </Card>


          <button
            onClick={onNavigate}
            onMouseEnter={() => setCtaHovered(true)}
            onMouseLeave={() => setCtaHovered(false)}
            style={{
              all: "unset",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 9,
              width: "100%",
              boxSizing: "border-box",
              background: ctaHovered ? C.greenHover : C.greenDark,
              borderRadius: 8,
              padding: "14px 20px",
              transition: "background 0.15s ease",
            }}
          >
            <span style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: 14,
              fontWeight: 500,
              color: "#fff",
            }}>
              Voltar ao simulador
            </span>
          </button>

        </div>
      </main>

      <Footer />
    </div>
  );
}
