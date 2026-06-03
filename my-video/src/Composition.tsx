import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Sequence,
} from "remotion";

// ── helpers ──────────────────────────────────────────────────────────────────

function fadeIn(frame: number, start: number, duration = 20) {
  return interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

// ── Scene 1: Title ────────────────────────────────────────────────────────────

const TitleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleScale = spring({ frame, fps, config: { damping: 12, stiffness: 80 } });
  const subtitleOpacity = fadeIn(frame, 25);
  const tagOpacity = fadeIn(frame, 45);

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%)",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        gap: 20,
      }}
    >
      <div style={{ fontSize: 80, transform: `scale(${titleScale})`, lineHeight: 1 }}>⚠️</div>

      <div
        style={{
          color: "#e94560",
          fontSize: 58,
          fontWeight: 900,
          fontFamily: "Arial Black, sans-serif",
          textTransform: "uppercase",
          letterSpacing: 4,
          transform: `scale(${titleScale})`,
          textAlign: "center",
          padding: "0 40px",
          textShadow: "0 4px 20px rgba(233,69,96,0.5)",
        }}
      >
        Fall from Vehicle
      </div>

      <div
        style={{
          color: "#ffffff",
          fontSize: 28,
          fontFamily: "Arial, sans-serif",
          opacity: subtitleOpacity,
          textAlign: "center",
          letterSpacing: 2,
        }}
      >
        DRIVER SAFETY AWARENESS
      </div>

      <div
        style={{
          color: "#a8b2c1",
          fontSize: 18,
          fontFamily: "Arial, sans-serif",
          opacity: tagOpacity,
          marginTop: 10,
          textAlign: "center",
          letterSpacing: 1,
        }}
      >
        Know the risks. Protect yourself and others.
      </div>
    </AbsoluteFill>
  );
};

// ── Scene 2: Stat cards ───────────────────────────────────────────────────────

const StatCard: React.FC<{
  stat: string;
  label: string;
  color: string;
  delay: number;
}> = ({ stat, label, color, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    frame: frame - delay,
    fps,
    config: { damping: 14, stiffness: 100 },
  });

  return (
    <div
      style={{
        background: "rgba(255,255,255,0.05)",
        border: `2px solid ${color}`,
        borderRadius: 16,
        padding: "30px 40px",
        textAlign: "center",
        transform: `scale(${scale})`,
        minWidth: 260,
        boxShadow: `0 0 30px ${color}44`,
      }}
    >
      <div
        style={{
          color,
          fontSize: 56,
          fontWeight: 900,
          fontFamily: "Arial Black, sans-serif",
          lineHeight: 1,
        }}
      >
        {stat}
      </div>
      <div
        style={{
          color: "#cdd6e0",
          fontSize: 17,
          fontFamily: "Arial, sans-serif",
          marginTop: 10,
          lineHeight: 1.4,
        }}
      >
        {label}
      </div>
    </div>
  );
};

const StatsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const headingOpacity = fadeIn(frame, 0);

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #0d1117 0%, #161b22 100%)",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        gap: 40,
        padding: 60,
      }}
    >
      <div
        style={{
          color: "#f0f6fc",
          fontSize: 34,
          fontFamily: "Arial, sans-serif",
          fontWeight: 700,
          opacity: headingOpacity,
          letterSpacing: 1,
        }}
      >
        The Numbers Don't Lie
      </div>

      <div style={{ display: "flex", gap: 30, flexWrap: "wrap", justifyContent: "center" }}>
        <StatCard
          stat="~800"
          label="workers killed per year from falls involving vehicles & equipment (US)"
          color="#e94560"
          delay={5}
        />
        <StatCard
          stat="#2"
          label="leading cause of workplace fatalities in transport & warehousing"
          color="#f78166"
          delay={15}
        />
        <StatCard
          stat="34%"
          label="of serious injuries happen during entry / exit from the cab"
          color="#ffa657"
          delay={25}
        />
      </div>
    </AbsoluteFill>
  );
};

// ── Scene 3: Animated fall diagram ───────────────────────────────────────────

const FallScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const labelOpacity = fadeIn(frame, 0, 15);

  const fallProgress = interpolate(frame, [30, 80], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: (t) => t * t,
  });

  const personY = interpolate(fallProgress, [0, 1], [0, 250]);
  const personRotate = interpolate(fallProgress, [0, 1], [0, 75]);
  const impactOpacity = interpolate(frame, [80, 90], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const warningScale = spring({
    frame: frame - 82,
    fps,
    config: { damping: 8, stiffness: 200 },
  });

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(160deg, #1c1c2e 0%, #2d1b69 100%)",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          color: "#e2e8f0",
          fontSize: 26,
          fontFamily: "Arial, sans-serif",
          fontWeight: 700,
          opacity: labelOpacity,
          marginBottom: 10,
          letterSpacing: 1,
        }}
      >
        Average truck cab height:{" "}
        <span style={{ color: "#ffa657" }}>1.2 – 1.5 m</span>
      </div>

      <div style={{ position: "relative", width: 500, height: 360 }}>
        {/* Cab body */}
        <div
          style={{
            position: "absolute",
            left: 60,
            top: 40,
            width: 200,
            height: 150,
            background: "#2563eb",
            borderRadius: "12px 12px 0 0",
            border: "3px solid #3b82f6",
          }}
        />
        {/* Windshield */}
        <div
          style={{
            position: "absolute",
            left: 80,
            top: 56,
            width: 140,
            height: 76,
            background: "#bfdbfe",
            borderRadius: 6,
            opacity: 0.6,
          }}
        />
        {/* Step */}
        <div
          style={{
            position: "absolute",
            left: 220,
            top: 154,
            width: 60,
            height: 16,
            background: "#475569",
            borderRadius: 4,
          }}
        />
        {/* Wheels */}
        {[80, 200].map((left) => (
          <div
            key={left}
            style={{
              position: "absolute",
              left,
              top: 186,
              width: 70,
              height: 70,
              borderRadius: "50%",
              background: "#1e293b",
              border: "6px solid #64748b",
            }}
          />
        ))}
        {/* Height arrow */}
        <div
          style={{
            position: "absolute",
            left: 295,
            top: 48,
            width: 3,
            height: 200,
            background: "#fbbf24",
            opacity: labelOpacity,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 280,
            top: 42,
            color: "#fbbf24",
            fontSize: 18,
            opacity: labelOpacity,
          }}
        >
          ▲
        </div>
        <div
          style={{
            position: "absolute",
            left: 280,
            top: 242,
            color: "#fbbf24",
            fontSize: 18,
            opacity: labelOpacity,
          }}
        >
          ▼
        </div>
        <div
          style={{
            position: "absolute",
            left: 310,
            top: 128,
            color: "#fbbf24",
            fontSize: 16,
            fontFamily: "Arial, sans-serif",
            fontWeight: 700,
            opacity: labelOpacity,
          }}
        >
          ~1.4 m
        </div>
        {/* Ground */}
        <div
          style={{
            position: "absolute",
            bottom: 30,
            left: 0,
            right: 0,
            height: 8,
            background: "#475569",
            borderRadius: 4,
          }}
        />
        {/* Falling person */}
        <div
          style={{
            position: "absolute",
            left: 232,
            top: 80 + personY,
            transform: `rotate(${personRotate}deg)`,
            fontSize: 38,
            opacity: frame > 82 ? 0 : 1,
          }}
        >
          🧍
        </div>
        {/* Impact */}
        <div
          style={{
            position: "absolute",
            left: 205,
            bottom: 36,
            fontSize: 38,
            opacity: impactOpacity,
          }}
        >
          💥
        </div>
      </div>

      <div
        style={{
          color: "#ef4444",
          fontSize: 22,
          fontFamily: "Arial Black, sans-serif",
          fontWeight: 900,
          opacity: impactOpacity,
          transform: `scale(${warningScale})`,
          marginTop: 6,
          textTransform: "uppercase",
          letterSpacing: 2,
          textShadow: "0 0 20px rgba(239,68,68,0.8)",
        }}
      >
        Serious injury or death on impact
      </div>
    </AbsoluteFill>
  );
};

// ── Scene 4: Common causes ────────────────────────────────────────────────────

const CauseItem: React.FC<{ icon: string; text: string; delay: number }> = ({
  icon,
  text,
  delay,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const x = spring({ frame: frame - delay, fps, config: { damping: 14, stiffness: 90 } });
  const translateX = interpolate(x, [0, 1], [-80, 0]);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 20,
        background: "rgba(255,255,255,0.06)",
        borderRadius: 12,
        padding: "14px 26px",
        transform: `translateX(${translateX}px)`,
        opacity: x,
        width: 500,
      }}
    >
      <span style={{ fontSize: 32 }}>{icon}</span>
      <span
        style={{
          color: "#e2e8f0",
          fontSize: 19,
          fontFamily: "Arial, sans-serif",
          lineHeight: 1.3,
        }}
      >
        {text}
      </span>
    </div>
  );
};

const CausesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const headingOpacity = fadeIn(frame, 0);

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        gap: 14,
        padding: 60,
      }}
    >
      <div
        style={{
          color: "#fbbf24",
          fontSize: 32,
          fontFamily: "Arial Black, sans-serif",
          fontWeight: 900,
          opacity: headingOpacity,
          marginBottom: 6,
          letterSpacing: 1,
          textTransform: "uppercase",
        }}
      >
        Common Causes
      </div>
      <CauseItem icon="🦶" text="Slipping on wet or muddy steps and running boards" delay={8} />
      <CauseItem icon="🏃" text="Jumping down instead of using 3 points of contact" delay={18} />
      <CauseItem icon="📦" text="Carrying loads that block vision and grip while exiting" delay={28} />
      <CauseItem icon="⚡" text="Rushing — time pressure leads to skipped safe-exit steps" delay={38} />
      <CauseItem icon="🌙" text="Poor lighting during early-morning or night deliveries" delay={48} />
      <CauseItem icon="🤕" text="Fatigue reducing balance and reaction time" delay={58} />
    </AbsoluteFill>
  );
};

// ── Scene 5: Prevention ───────────────────────────────────────────────────────

const PreventionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headingOpacity = fadeIn(frame, 0);

  const rules = [
    {
      icon: "🤝",
      text: "Always maintain 3 points of contact (2 hands + 1 foot, or 2 feet + 1 hand)",
      delay: 10,
    },
    {
      icon: "👁️",
      text: "Face the vehicle when climbing in or out — never jump down",
      delay: 24,
    },
    {
      icon: "🧤",
      text: "Wear non-slip gloves and boots with good grip",
      delay: 38,
    },
    {
      icon: "🧹",
      text: "Keep steps, boards and cab floor clear of mud, oil and debris",
      delay: 52,
    },
  ];

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #052e16 0%, #14532d 100%)",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        gap: 22,
        padding: 60,
      }}
    >
      <div
        style={{
          color: "#86efac",
          fontSize: 32,
          fontFamily: "Arial Black, sans-serif",
          fontWeight: 900,
          opacity: headingOpacity,
          marginBottom: 6,
          letterSpacing: 1,
          textTransform: "uppercase",
        }}
      >
        Prevention: What YOU Can Do
      </div>

      {rules.map((r, i) => {
        const scale = spring({
          frame: frame - r.delay,
          fps,
          config: { damping: 12, stiffness: 120 },
        });
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 22,
              background: "rgba(134,239,172,0.1)",
              border: "1.5px solid rgba(134,239,172,0.3)",
              borderRadius: 14,
              padding: "18px 32px",
              transform: `scale(${scale})`,
              width: 700,
            }}
          >
            <span style={{ fontSize: 36 }}>{r.icon}</span>
            <span
              style={{
                color: "#dcfce7",
                fontSize: 20,
                fontFamily: "Arial, sans-serif",
                lineHeight: 1.4,
              }}
            >
              {r.text}
            </span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── Scene 6: Closing ──────────────────────────────────────────────────────────

const ClosingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({ frame, fps, config: { damping: 12, stiffness: 70 } });
  const line1Opacity = fadeIn(frame, 20);
  const line2Opacity = fadeIn(frame, 40);
  const logoOpacity = fadeIn(frame, 55);

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%)",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        gap: 20,
      }}
    >
      <div style={{ fontSize: 70, transform: `scale(${scale})` }}>🛡️</div>

      <div
        style={{
          color: "#ffffff",
          fontSize: 42,
          fontWeight: 900,
          fontFamily: "Arial Black, sans-serif",
          transform: `scale(${scale})`,
          textAlign: "center",
          letterSpacing: 2,
        }}
      >
        Your Safety is Non-Negotiable
      </div>

      <div
        style={{
          color: "#86efac",
          fontSize: 22,
          fontFamily: "Arial, sans-serif",
          opacity: line1Opacity,
          textAlign: "center",
          maxWidth: 700,
          lineHeight: 1.5,
        }}
      >
        Take the extra few seconds to exit safely — every single time.
      </div>

      <div
        style={{
          color: "#a8b2c1",
          fontSize: 18,
          fontFamily: "Arial, sans-serif",
          opacity: line2Opacity,
          textAlign: "center",
          maxWidth: 620,
          lineHeight: 1.6,
        }}
      >
        One slip can mean broken bones, spinal injury, or worse.
        <br />
        No delivery or schedule is worth your life.
      </div>

      <div
        style={{
          color: "#fbbf24",
          fontSize: 16,
          fontFamily: "Arial, sans-serif",
          opacity: logoOpacity,
          marginTop: 20,
          letterSpacing: 2,
          textTransform: "uppercase",
        }}
      >
        Langridge Organic — Safety First
      </div>
    </AbsoluteFill>
  );
};

// ── Root composition ──────────────────────────────────────────────────────────

export const VehicleSafetyVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence from={0} durationInFrames={90}>
        <TitleScene />
      </Sequence>
      <Sequence from={90} durationInFrames={90}>
        <StatsScene />
      </Sequence>
      <Sequence from={180} durationInFrames={90}>
        <FallScene />
      </Sequence>
      <Sequence from={270} durationInFrames={90}>
        <CausesScene />
      </Sequence>
      <Sequence from={360} durationInFrames={90}>
        <PreventionScene />
      </Sequence>
      <Sequence from={450} durationInFrames={75}>
        <ClosingScene />
      </Sequence>
    </AbsoluteFill>
  );
};
