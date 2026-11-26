import { SimulationArtifact } from '../types/simulation';
import { PHOTOELECTRIC_HTML } from './presets/photoelectricHtml';
import { ROLLING_MOTION_HTML } from './presets/rollingMotionHtml';
import { YDSE_HTML } from './presets/ydseHtml';
import { GALVANIC_CELL_HTML } from './presets/galvanicCellHtml';
import { SELF_INDUCTION_HTML } from './presets/selfInductionHtml';
import { COMPLEX_ARGAND_HTML } from './presets/complexArgandHtml';
import { CALCULUS_3B1B_HTML } from './presets/calculus3b1bHtml';
import { CENTROID_HTML } from './presets/centroidHtml';
import { CIRCLE_TANGENT_PERP_HTML } from './presets/circleTangentPerpHtml';

export const PRESET_SIMULATIONS: SimulationArtifact[] = [
  {
    id: 'preset-centroid',
    title: 'Centroid of a Triangle & Dynamic Vertices',
    subject: 'Mathematics',
    subtopic: 'Coordinate Geometry · Triangle Centers',
    language: 'Hinglish',
    summary:
      'Step-by-step teacher drawing of Triangle ABC, opposite midpoints, 3 medians meeting at Centroid G with 2:1 ratio, and dynamic morphing of vertices A, B, C.',
    keyFormulas: [
      {
        name: 'Centroid Formula',
        equation: 'G = ((x₁ + x₂ + x₃)/3 , (y₁ + y₂ + y₃)/3)',
        meaning: 'Average of coordinates of the three vertices A, B, and C.',
      },
      {
        name: 'Median Division Ratio',
        equation: 'AG : GD = BG : GE = CG : GF = 2 : 1',
        meaning: 'Centroid divides every median in 2:1 ratio from the vertex.',
      },
      {
        name: 'Equal Area Partition',
        equation: 'Area(ΔGAB) = Area(ΔGBC) = Area(ΔGCA) = Δ / 3',
        meaning: 'Splits any triangle into three equal-area parts.',
      },
    ],
    jeeTraps: [
      'Even when a triangle becomes obtuse and its Orthocenter or Circumcenter goes outside, the Centroid G ALWAYS stays strictly inside the triangle.',
      'The 2:1 ratio is ALWAYS measured from the vertex towards the midpoint (AG : GD = 2 : 1), never the reverse.',
    ],
    conceptsCovered: [
      'Definition of Median & Centroid',
      '2:1 Section Formula Proof',
      'Dynamic Vertex Invariance',
      'Equal Area Δ/3 Partition',
    ],
    html: CENTROID_HTML,
    createdAt: '2026-11-26T00:00:00.000Z',
    isPreset: true,
    reelScript: {
      hookKicker: 'MATHS GEOMETRY · TEACHER BOARD PROOF',
      heading: 'Centroid क्या है? Vertices बदलने पर भी 2:1 क्यों रहता है?',
      subheading: 'G = ((x₁+x₂+x₃)/3 , (y₁+y₂+y₃)/3)  ·  AG : GD = 2 : 1',
      narration:
        'देखो दोस्तों, सबसे पहले एक Triangle ABC बनाओ और इसके तीनों sides के exact midpoints D, E, F mark करो। अब हर vertex को उसके सामने वाले midpoint से मिलाओ — इन्हें ही हम Medians कहते हैं! ध्यान से देखो, तीनों Medians AD, BE और CF हमेशा एक ही point Centroid G पर intersect करते हैं। और कमाल की बात यह है कि Centroid हर median को vertex से 2 is to 1 ratio में divide करता है! अब देखो जैसे-जैसे हम Triangle के vertices A, B, C को अलग-अलग positions पर drag और change करते हैं, Triangle का shape बदलता है, लेकिन G equal to x-1 plus x-2 plus x-3 divided by 3 हमेशा अंदर रहता है और ratio 2:1 कभी नहीं बदलता!',
    },
  },
  {
    id: 'preset-circle-tangent-perp',
    title: 'Theorem: Circle Tangent ⊥ Radius (OP ⊥ XY Proof)',
    subject: 'Mathematics',
    subtopic: 'Euclidean Circle Geometry · Theorems',
    language: 'Hinglish',
    summary:
      'Step-by-step board proof that the radius OP at the point of contact is always perpendicular to tangent XY using the shortest-distance inequality OQ > OR = OP.',
    keyFormulas: [
      {
        name: 'External Point Inequality',
        equation: 'OQ = OR + RQ > OR = OP',
        meaning: 'Any other point Q on tangent XY lies outside the circle, so OQ > OP.',
      },
      {
        name: 'Shortest Distance Theorem',
        equation: 'OP ⊥ XY  ⇒  ∠OPQ = 90°',
        meaning: 'The shortest line segment from center O to tangent XY is perpendicular to XY.',
      },
    ],
    jeeTraps: [
      'In coordinate geometry, the normal at any point on a circle ALWAYS passes through its center O.',
      'Length of tangent from external point Q is √(OQ² − r²) strictly because ΔOPQ is a right-angled triangle at P.',
    ],
    conceptsCovered: [
      'Point of Tangency & Secant Comparison',
      'Shortest Distance = Perpendicular Proof',
      'Rotational Invariance Around Circle',
    ],
    html: CIRCLE_TANGENT_PERP_HTML,
    createdAt: '2026-11-26T00:00:00.000Z',
    isPreset: true,
    reelScript: {
      hookKicker: 'CIRCLE THEOREM · STEP-BY-STEP PROOF',
      heading: 'Circle के Tangent पर Radius हमेशा 90° क्यों होता है?',
      subheading: 'OQ = OR + RQ > OP  ⇒  OP Shortest ⇒ OP ⊥ XY',
      narration:
        'देखो दोस्तों, आज हम prove करेंगे कि circle का radius हमेशा tangent के perpendicular क्यों होता है! सबसे पहले center O से एक circle और point P पर touch करती हुई tangent line XY बनाओ, और radius OP को join करो। अब proof के लिए tangent XY पर P के अलावा कोई भी दूसरा point Q लो और O से Q को मिलाओ। ध्यान से देखो, OQ circle को R पर cut करता है और Q circle के बाहर है, इसलिए OQ equals OR plus RQ हमेशा radius OP से बड़ा होगा! इसका सीधा मतलब है कि center O से line XY तक सबसे छोटी distance सिर्फ OP है। और geometry का नियम कहता है कि shortest distance हमेशा perpendicular होती है, इसलिए angle OPQ हमेशा 90 degree रहेगा चाहे P को कहीं भी घुमा लो!',
    },
  },
  {
    id: 'preset-self-induction',
    title: 'Self-Induction, Back EMF & RL Transient Lab (Class 12)',
    subject: 'Physics',
    subtopic: 'Electromagnetic Induction',
    language: 'English',
    summary:
      'Visualizes solenoid magnetic flux Φ = LI, Lenz back EMF polarity, current growth/decay curves, and the t = 0⁺ open-circuit vs steady-state short-wire JEE traps.',
    keyFormulas: [
      {
        name: 'Self-Induced Back EMF',
        equation: 'ε_L = −L (dI / dt)  |  L = μ₀ n² A l',
        meaning: 'Opposes any instantaneous change in current through the solenoid.',
      },
      {
        name: 'RL Growth & Decay',
        equation: 'I(t) = (E/R)(1 − e^(−t/τ))  |  τ = L / R',
        meaning: 'Time constant τ determines how quickly current approaches steady state.',
      },
      {
        name: 'Stored Magnetic Energy',
        equation: 'U_B = ½ L I²',
        meaning: 'Energy stored in the magnetic field inside the inductor coil.',
      },
    ],
    jeeTraps: [
      'At t = 0⁺ right after closing a switch, an uncharged inductor acts as an open circuit (I = 0); at t → ∞ it acts as an ideal zero-resistance wire.',
      'During RL charging, exactly 50% of battery work is stored in L and 50% dissipates as heat in R.',
      'Opening a live inductive circuit causes massive |dI/dt| spikes, producing high voltage sparks across the switch.',
    ],
    conceptsCovered: [
      'Solenoid Self-Inductance & Flux',
      'Lenz Law Induced Polarity',
      'Time Constant τ = L/R',
      'Magnetic Field Energy Storage',
    ],
    html: SELF_INDUCTION_HTML,
    createdAt: '2026-11-25T00:00:00.000Z',
    isPreset: true,
    reelScript: {
      hookKicker: 'CLASS 12 PHYSICS · JEE ADVANCED TRAP',
      heading: 'Inductor Current को क्यों रोकता है?',
      subheading: 'ε_L = −L (dI/dt) · t = 0⁺ Open vs t → ∞ Short',
      narration:
        'देखो दोस्तों, जैसे ही हम switch close करते हैं, battery चाहती है कि circuit में तुरंत current दौड़े। लेकिन inductor coil के अंदर बदलता हुआ magnetic flux, Lenz Law के हिसाब से एक उल्टा Back EMF पैदा करता है जो इस rise का विरोध करता है! ध्यान से देखो: t equal to zero plus पर inductor बिल्कुल open circuit बन जाता है, यानी current zero और पूरा battery voltage coil पर। जैसे-जैसे time constant tau equals L by R आगे बढ़ता है, current exponentially steady state तक पहुँचता है, और t tends to infinity पर ideal inductor एक zero-resistance short wire बन जाता है!',
    },
  },
  {
    id: 'preset-photoelectric',
    title: 'Photoelectric Effect & Stopping Potential Lab',
    subject: 'Physics',
    subtopic: 'Quantum & Modern Physics',
    language: 'English',
    summary:
      'Simulates photon wave-packets ejecting electrons inside an evacuated phototube, showing parabolic turnaround under retarding collector voltage and synchronized I-V and K_max-frequency curves.',
    keyFormulas: [
      {
        name: "Einstein's Photoelectric Equation",
        equation: 'K_max = hν − φ = (hc / λ) − φ',
        meaning: 'Maximum kinetic energy of emitted photoelectrons for λ ≤ λ₀.',
      },
      {
        name: 'Stopping Potential',
        equation: 'e V₀ = hν − hν₀',
        meaning: 'Minimum retarding potential needed to reduce photocurrent to zero.',
      },
      {
        name: 'Threshold Wavelength',
        equation: 'λ₀ = hc / φ ≈ 1240 / φ(eV) nm',
        meaning: 'Maximum incident wavelength capable of causing photoemission.',
      },
    ],
    jeeTraps: [
      'Keeping beam intensity constant while decreasing wavelength reduces photon flux (P/hν), decreasing saturation current.',
      'Slope of V₀ vs ν is h/e — strictly universal and independent of cathode material.',
      'Photoelectrons have a continuous KE spectrum from 0 up to K_max due to subsurface collisions.',
    ],
    conceptsCovered: [
      'Work Function & Threshold Frequency',
      'Saturation Current vs Light Intensity',
      'Retarding Electric Field Turnaround',
      'Planck Constant Slope Determination',
    ],
    html: PHOTOELECTRIC_HTML,
    createdAt: '2026-11-25T00:00:00.000Z',
    isPreset: true,
    reelScript: {
      hookKicker: 'MODERN PHYSICS · 4 MARK SURE-SHOT',
      heading: 'Intensity बढ़ाने पर भी Electron क्यों नहीं निकला?',
      subheading: 'K_max = hc/λ − φ  |  eV₀ = hν − φ',
      narration:
        'अक्सर students सोचते हैं कि light तेज़ करने से electrons ज़रूर निकलेंगे, लेकिन देखो सच क्या है! जब तक एक single photon की energy h-nu, work function phi से कम है, चाहे कितनी भी intensity बढ़ा लो, zero photoelectrons निकलेंगे। जैसे ही wavelength threshold से कम होती है, emission तुरंत शुरू होता है। अब अगर intensity बढ़ाते हो तो सिर्फ photon की गिनती और saturation current बढ़ता है, stopping potential V-naught बिल्कुल same रहता है! और देखो negative voltage पर electrons हवा में parabolic U-turn मार रहे हैं।',
    },
  },
  {
    id: 'preset-rolling',
    title: 'Rolling Motion & Slipping Threshold Lab',
    subject: 'Physics',
    subtopic: 'Rotational Dynamics',
    language: 'English',
    summary:
      'Models rigid-body dynamics on an incline across spheres, discs, and rings, detecting the exact critical friction threshold where pure rolling transitions to rolling with slipping.',
    keyFormulas: [
      {
        name: 'Pure Rolling Acceleration',
        equation: 'a_cm = g sinθ / (1 + I / MR²)',
        meaning: 'Center-of-mass acceleration down an incline when v_cm = ωR holds.',
      },
      {
        name: 'Critical Friction Condition',
        equation: 'μ_s ≥ [β / (1 + β)] tanθ',
        meaning: 'Minimum static friction coefficient required to prevent slipping.',
      },
      {
        name: 'Slipping Acceleration',
        equation: 'a_cm = g (sinθ − μ_k cosθ)',
        meaning: 'Translational acceleration once friction saturates at μ_k N.',
      },
    ],
    jeeTraps: [
      'Static friction performs zero net work during pure rolling because the instantaneous contact velocity is zero.',
      'When μ < μ_crit, linear acceleration increases while angular acceleration decreases, dissipating mechanical energy as heat.',
      'Shape race speed depends strictly on β = I/MR², never on mass M or radius R.',
    ],
    conceptsCovered: [
      'Torque Balance & Shape Factor β',
      'Contact-Point Instantaneous Velocity',
      'Pure Rolling vs Slipping Transition',
      'Translational vs Rotational KE Partition',
    ],
    html: ROLLING_MOTION_HTML,
    createdAt: '2026-11-25T00:00:00.000Z',
    isPreset: true,
    reelScript: {
      hookKicker: 'ROTATIONAL DYNAMICS · TOP JEE CONCEPT',
      heading: 'Sphere, Disc और Ring में कौन जीतेगा?',
      subheading: 'a_cm = g sinθ / (1 + β)  |  μ_crit = [β/(1+β)] tanθ',
      narration:
        'Incline पर अगर Solid Sphere, Disc और Ring को एक साथ छोड़ा जाए, तो mass या radius कुछ भी हो, हमेशा Solid Sphere जीतेगा! क्योंकि उसका shape factor beta सिर्फ two by five है, तो कम potential energy rotation में जाती है और ज़्यादा translational speed मिलती है। Pure rolling में static friction ऊपर की तरफ़ लगता है, लेकिन contact point की velocity zero होने से friction zero work करता है! पर अगर angle theta बढ़ा दिया और mu critical threshold से कम हो गया, तो slipping शुरू होकर heat loss होने लगता है।',
    },
  },
  {
    id: 'preset-ydse',
    title: "Young's Double Slit (YDSE) & Slab Shift Lab",
    subject: 'Physics',
    subtopic: 'Wave Optics',
    language: 'English',
    summary:
      'Visualizes coherent circular wavefront interference, true spectral fringe patterns, and optical path shifts when a thin dielectric glass slab covers one slit.',
    keyFormulas: [
      {
        name: 'Fringe Width',
        equation: 'β = λD / d',
        meaning: 'Uniform spatial separation between consecutive maxima or minima.',
      },
      {
        name: 'Glass Slab Fringe Shift',
        equation: 'Δy = (μ − 1) t D / d',
        meaning: 'Shift of central bright fringe toward the slit covered by slab (μ, t).',
      },
      {
        name: 'Screen Intensity Profile',
        equation: 'I(y) = 4 I₀ cos²(π d y / λD)',
        meaning: 'Spatial intensity modulation across the observation screen.',
      },
    ],
    jeeTraps: [
      'Inserting a thin glass slab shifts the entire fringe pattern uniformly without altering fringe width β.',
      'Immersing the entire YDSE apparatus in a liquid of index n reduces wavelength to λ/n, shrinking β to β/n.',
      'If slit separation d < λ, no higher-order maxima exist on the screen beyond the central bright fringe.',
    ],
    conceptsCovered: [
      'Coherent Circular Wavefront Superposition',
      'Optical Path Difference (μ − 1)t',
      'Central Maxima Displacement',
      'Spectral Wavelength Scaling',
    ],
    html: YDSE_HTML,
    createdAt: '2026-11-25T00:00:00.000Z',
    isPreset: true,
    reelScript: {
      hookKicker: 'WAVE OPTICS · GLASS SLAB SHIFT',
      heading: 'एक पतली Glass Slab पूरे Pattern को कैसे खिसकाती है?',
      subheading: 'β = λD / d  |  Δy = (μ − 1)t D / d',
      narration:
        'Young Double Slit Experiment में जब S-one और S-two से coherent waves निकलती हैं, तो screen पर बराबर दूरी की bright और dark fringes बनती हैं जिनकी fringe width beta equals lambda D by d होती है। अब JEE का favourite twist देखो: जैसे ही हम upper slit S-one के आगे refractive index mu और thickness t की पतली glass slab रखते हैं, ऊपर वाली ray को extra optical path mu minus one into t चलना पड़ता है। नतीजा? पूरा Central Bright Fringe ऊपर की तरफ़ shift हो जाता है, बिना fringe width बदले!',
    },
  },
  {
    id: 'preset-galvanic',
    title: 'Daniel Galvanic Cell & Nernst Equation Lab',
    subject: 'Chemistry',
    subtopic: 'Electrochemistry',
    language: 'English',
    summary:
      'Simulates electron drift, KNO₃ salt bridge ion migration, and real-time cell potential changes across concentrations and temperatures via the Nernst equation.',
    keyFormulas: [
      {
        name: 'Nernst Equation',
        equation: 'E_cell = E°_cell − (2.303 RT / nF) log₁₀(Q)',
        meaning: 'Determines instantaneous cell EMF under non-standard ionic concentrations.',
      },
      {
        name: 'Gibbs Free Energy',
        equation: 'ΔG = −n F E_cell',
        meaning: 'Spontaneity condition; ΔG < 0 whenever E_cell > 0.',
      },
      {
        name: 'Reaction Quotient',
        equation: 'Q = [Zn²⁺] / [Cu²⁺]',
        meaning: 'Ratio of anode product ion activity to cathode reactant ion activity.',
      },
    ],
    jeeTraps: [
      'Electrons flow strictly through the external metallic wire, never through the salt bridge or aqueous solution.',
      'Increasing temperature changes the Nernst slope (2.303RT/nF) even if standard potential E° is approximated constant.',
      'Diluting the anode compartment ([Zn²⁺] decreases) increases E_cell, whereas diluting the cathode compartment decreases E_cell.',
    ],
    conceptsCovered: [
      'Anode Oxidation & Cathode Reduction',
      'Salt Bridge Electrical Neutrality',
      'Concentration Dependence of EMF',
      'Gibbs Energy & Equilibrium Dead Cell',
    ],
    html: GALVANIC_CELL_HTML,
    createdAt: '2026-11-25T00:00:00.000Z',
    isPreset: true,
    reelScript: {
      hookKicker: 'ELECTROCHEMISTRY · NERNST EQUATION',
      heading: 'Salt Bridge में Electrons क्यों नहीं चलते?',
      subheading: 'E_cell = E° − (2.303RT/nF) log₁₀([Zn²⁺]/[Cu²⁺])',
      narration:
        'Daniel Galvanic Cell में सबसे बड़ा confusion यही होता है कि circuit पूरा कैसे होता है! ध्यान से देखो: Zinc anode oxidize होकर electrons सिर्फ़ बाहरी metallic wire से Copper cathode तक भेजता है। Salt bridge के अंदर potassium ions और nitrate ions move करते हैं ताकि दोनों beakers की electrical neutrality बनी रहे, वहाँ electrons कभी flow नहीं करते! और Nernst Equation कहती है कि जैसे-जैसे Copper ion concentration बढ़ाओ या Zinc घटाओ, cell का EMF one point one zero volt से भी ऊपर चला जाता है।',
    },
  },
  {
    id: 'preset-complex-argand',
    title: 'Complex Numbers, Euler Rotation & Roots of Unity Lab',
    subject: 'Mathematics',
    subtopic: 'Complex Argand Geometry',
    language: 'English',
    summary:
      '3Blue1Brown & GeoGebra style Argand lab visualizing z₁·z₂ rotation-scaling spirals, regular n-th roots of unity polygons, and the Apollonius circle vs line locus switch.',
    keyFormulas: [
      {
        name: 'Euler Polar Multiplication',
        equation: 'z₁ · z₂ = (r₁ r₂) e^{i(θ₁ + θ₂)}',
        meaning: 'Complex multiplication stretches by |z₂| and rotates counter-clockwise by arg(z₂).',
      },
      {
        name: 'n-th Roots of Unity',
        equation: 'z_k = e^{i 2πk/n},   ∑ z_k = 0',
        meaning: 'Equally spaced vertices of a regular n-gon on the unit circle |z| = 1.',
      },
      {
        name: 'Apollonius Circle Locus',
        equation: '|z − z₁| = k |z − z₂|',
        meaning: 'Forms a perpendicular bisector line at k = 1 and a circle for all k ≠ 1.',
      },
    ],
    jeeTraps: [
      'Multiplying by i rotates by +90°, while dividing by i rotates by −90° (same as multiplying by −i).',
      'In |z − z₁| = k|z − z₂|, students forget that k = 1 degenerates the Apollonius circle into a straight line!',
      'Sum of any geometric power ∑ ω^(rk) over roots of unity is 0 UNLESS r is a multiple of n, where it jumps to n.',
    ],
    conceptsCovered: [
      'Interactive Argand Vector Dragging',
      'Euler Spiral Multiplication',
      'Roots of Unity Polygon Symmetry',
      'Apollonius Locus Transition',
    ],
    html: COMPLEX_ARGAND_HTML,
    createdAt: '2026-11-26T00:00:00.000Z',
    isPreset: true,
    reelScript: {
      hookKicker: 'IIT JEE MATHS · 3BLUE1BROWN VISUAL',
      heading: 'Complex Number को Multiply करने पर Vector घूमता क्यों है?',
      subheading: 'z₁·z₂ = r₁r₂ e^{i(θ₁+θ₂)}  |  |z−z₁| = k|z−z₂|',
      narration:
        'Maths का सबसे खूबसूरत जादू देखो! जब हम एक complex number z-one को z-two से multiply करते हैं, तो algebra में सिर्फ़ bracket खुलता है, लेकिन Argand plane पर z-one vector, r-two गुना stretch होकर theta-two angle से anti-clockwise घूम जाता है! इसी तरह z power n equals one के सारे roots, unit circle पर एक perfect regular polygon बनाते हैं जिनका vector sum हमेशा zero होता है। और JEE का सबसे बड़ा locus trap देखो: mod z minus z-one equals k times mod z minus z-two — k equal to one पर यह एक सीधी line है, पर k थोड़ा सा भी बदलते ही पूरा locus Apollonius circle बन जाता है!',
    },
  },
  {
    id: 'preset-calculus-3b1b',
    title: 'Calculus Studio: Secant → Tangent, Riemann Area & Taylor Morph',
    subject: 'Mathematics',
    subtopic: 'Differential & Integral Calculus',
    language: 'English',
    summary:
      'Desmos & 3Blue1Brown style interactive calculus workbench showing secant chords snapping to exact tangents, Riemann rectangles converging to definite integrals, and Taylor polynomials wrapping sin(x).',
    keyFormulas: [
      {
        name: 'Derivative Limit',
        equation: "f'(x₀) = lim(h→0) [f(x₀ + h) − f(x₀)] / h",
        meaning: 'Instantaneous tangent slope obtained as the secant interval Δx collapses to zero.',
      },
      {
        name: 'Riemann Definite Integral',
        equation: '∫ₐᵇ f(x) dx = lim(n→∞) ∑ f(xᵢ) Δx',
        meaning: 'Net signed area bounded between the curve and the x-axis.',
      },
      {
        name: 'Taylor Series Expansion',
        equation: 'sin(x) = x − x³/3! + x⁵/5! − x⁷/7! + ...',
        meaning: 'Successive odd derivatives match the curve curvature further away from x = 0.',
      },
    ],
    jeeTraps: [
      'A continuous function with a sharp corner (like |x|) has unequal LHD and RHD, so secant slopes fail to converge!',
      'Definite integral gives SIGNED area (negative below x-axis), whereas geometrical area requires ∫|f(x)|dx.',
      'Taylor series truncations only stay accurate near the expansion center unless order N grows rapidly.',
    ],
    conceptsCovered: [
      'Secant Chord Slope Triangle',
      'Signed Riemann Area Accumulation',
      'Taylor Polynomial Convergence',
      'Fundamental Theorem of Calculus',
    ],
    html: CALCULUS_3B1B_HTML,
    createdAt: '2026-11-26T00:00:00.000Z',
    isPreset: true,
    reelScript: {
      hookKicker: 'JEE CALCULUS · LIVE VISUAL PROOF',
      heading: 'Secant Line, Tangent कैसे बनती है और Area Integral कैसे?',
      subheading: "f'(x) = lim(h→0) Δy/Δx  |  ∫f(x)dx = lim(n→∞) ∑f(xᵢ)Δx",
      narration:
        'Calculus को रटना बंद करो और screen पर live देखो! जब दो points के बीच का gap delta-x धीरे-धीरे zero के पास आता है, तो yellow secant chord एकदम smooth emerald tangent line में बदल जाती है और उसका slope हमें exact derivative देता है। अब integration देखो: जितने ज़्यादा पतले Riemann rectangles हम बढ़ाते हैं, staircase का error उतना ही गायब होकर exact signed area निकल आता है। और जब Taylor series में odd power terms बढ़ते हैं, तो एक simple polynomial पूरी sin x wave को गले लगा लेता है!',
    },
  },
];

export const CURATED_JEE_TOPICS: Array<{
  title: string;
  subject: 'Physics' | 'Chemistry' | 'Mathematics';
  subtopic: string;
  hint: string;
}> = [
  {
    title: 'Conic Sections: Parabola & Ellipse Optical Reflection + Tangent Locus',
    subject: 'Mathematics',
    subtopic: 'Coordinate Geometry',
    hint: 'Animated light rays bouncing from focus, director circle, and moving tangent foot on auxiliary circle.',
  },
  {
    title: '2×2 Matrix Linear Transformation, Determinant Area & Eigenvectors',
    subject: 'Mathematics',
    subtopic: 'Matrices & Linear Algebra',
    hint: '3Blue1Brown morphing basis grid (i-hat, j-hat), sheared unit square area det(A), and invariant eigenvectors.',
  },
  {
    title: 'Differential Equations Slope Field & Orthogonal Trajectories',
    subject: 'Mathematics',
    subtopic: 'Differential Equations',
    hint: 'Interactive dy/dx direction vector field, Euler solution curves, and perpendicular trajectory families.',
  },
  {
    title: '3D Vectors, Cross Product Area & Skew Lines Shortest Distance',
    subject: 'Mathematics',
    subtopic: 'Vector & 3D Geometry',
    hint: 'Rotating 3D wireframe projection, parallelogram area |a×b|, and normal distance vector.',
  },
  {
    title: 'Carnot Engine Cycle & P-V / T-S Diagrams',
    subject: 'Physics',
    subtopic: 'Thermodynamics',
    hint: 'Animated piston + synchronized P-V isothermal/adiabatic loop + efficiency vs T_sink/T_source.',
  },
  {
    title: 'Lorentz Force & Helical Charge Trajectory in E & B Fields',
    subject: 'Physics',
    subtopic: 'Magnetism',
    hint: 'Charged particle pitch, cyclotron radius, velocity selector, and E×B drift.',
  },
  {
    title: 'Series RLC Circuit Resonance & Rotating Phasor Diagram',
    subject: 'Physics',
    subtopic: 'Alternating Current',
    hint: 'Live rotating V_L, V_C, V_R phasors + sharpness of resonance (Q-factor) curve.',
  },
  {
    title: 'Doppler Effect with Moving Source, Observer & Wind',
    subject: 'Physics',
    subtopic: 'Sound Waves',
    hint: 'Compressed wavefronts, shock cone Mach angle, and apparent frequency jumps.',
  },
  {
    title: 'SN2 Backside Attack & Walden Inversion vs SN1 Carbocation',
    subject: 'Chemistry',
    subtopic: 'Organic Mechanisms',
    hint: 'Reaction coordinate energy diagram, 1,2-hydride shift, and stereochemical inversion.',
  },
  {
    title: 'Bohr Hydrogen Atom Transitions & Spectral Series',
    subject: 'Chemistry',
    subtopic: 'Atomic Structure',
    hint: 'Interactive n₁ → n₂ electron jumps, Lyman/Balmer/Paschen photon emission & Rydberg spectrum.',
  },
  {
    title: 'Chemical Equilibrium & Le Chatelier Pressure-Temperature Shift',
    subject: 'Chemistry',
    subtopic: 'Physical Chemistry',
    hint: 'N₂ + 3H₂ ⇌ 2NH₃ vessel piston compression, inert gas at constant V vs constant P trap.',
  },
  {
    title: 'Weak Acid vs Strong Base Titration Curve & Buffer Region',
    subject: 'Chemistry',
    subtopic: 'Ionic Equilibrium',
    hint: 'Live pH vs mL curve, Henderson-Hasselbalch half-equivalence point, and indicator color.',
  },
];
