/* ===================== Chapter content ===================== */
const AXIOMS = ['u + (v + w) = (u + v) + w', 'v + w = w + v', 'There is a zero vector 0 with 0 + v = v', 'Every v has an inverse −v with v + (−v) = 0', 'a(bv) = (ab)v', '1v = v', 'a(v + w) = av + aw', '(a + b)v = av + bv'];

const CH = [
{
  id: 'vectors', n: 1, title: 'Vectors, what even are they?', short: 'Vectors',
  idea: 'A vector is an arrow rooted at the origin and a list of numbers at the same time. The power of linear algebra is translating between the two.',
  arc: 'Grant opens with three competing views (the physicist’s arrows, the computer scientist’s lists, the mathematician’s “anything you can add and scale”) and deliberately parks the third until the final chapter. He commits you to one picture: an arrow whose tail sits at the origin. Coordinates are then introduced as <i>walking instructions</i>, and the two operations that everything else is built from, addition and scaling, are each defined geometrically first and only then translated into the numeric rule. Watch how the numeric rule for addition is <i>derived</i> by regrouping steps rather than stated.',
  widgets: [['vectors']],
  keys: ['In linear algebra, vectors almost always start at the origin. When you think about many vectors at once, picture just their tips as points.', 'Coordinates are instructions: how far to walk along x, then parallel to y (then z).', 'Only two operations matter: vector addition and multiplication by a scalar. Every later topic is built from these.', 'Addition is tip-to-tail because each vector is a movement; doing one movement then another equals their sum.', 'Scalars stretch, squish or flip vectors. Numerically, every component gets multiplied.'],
  traps: ['Order of coordinates matters: (2, 3) and (3, 2) are different vectors.', 'Adding vectors is not “connecting the tips”. It is walking one, then the other.', 'A negative scalar does not shrink the arrow to nothing; it reverses its direction.'],
  ponder: [
    ['Why does tip-to-tail addition give exactly the componentwise rule?', 'Walking v then w is four steps: v₁ right, v₂ up, w₁ right, w₂ up. Horizontal and vertical steps don’t interfere, so regroup them: (v₁ + w₁) right, (v₂ + w₂) up. That regrouping is the formula.'],
    ['Is (2, 3) a point or a vector?', 'In this series it is the arrow from the origin to that point. “Points” are a way to draw many vectors at once without clutter. You’ll lean on that convention in the next chapter when the span of two vectors becomes a whole plane of dots.'],
    ['Why might a mathematician refuse to say what a vector “is”?', 'Because every useful fact only uses addition and scaling. Pin down what those operations must satisfy, and the results apply to arrows, lists, functions, anything. Chapter 16 makes this precise.']
  ],
  beyond: `<p><b>Embeddings are vectors.</b> A language model represents each token as a list of a few thousand numbers. The two operations from this chapter are exactly what models use: the transformer’s residual stream is a running <i>sum</i> of vectors written by each layer, and every optimizer step is “scale the gradient, add it to the weights”.</p><p><b>The translation goes both ways.</b> Grant says the value is in moving between pictures and numbers. In ML you do this constantly: a 768-dimensional activation is a list to the GPU and a direction in space to you, which is why ideas like “the direction for sentiment” make sense at all.</p>`,
  quiz: [
    { q: 'What does the 2D vector (−2, 3) tell you to do, starting at the origin?', o: ['Walk 2 left, then 3 up', 'Walk 2 down, then 3 right', 'Go to the point 2 left and 3 right', 'Rotate by −2, then scale by 3'], a: 0, e: 'First coordinate: along x (negative = left). Second: parallel to y.' },
    { q: '3·(1, −2) + (0, 4) = ?', o: ['(3, −2)', '(3, 2)', '(3, −6)', '(1, 2)'], a: 0, e: '(3, −6) + (0, 4) = (3, −2).' },
    { q: 'Multiplying a vector by −0.5 does what?', o: ['Flips it and halves its length', 'Halves its length, same direction', 'Rotates it by 90°', 'Moves its tail to the tip'], a: 0, e: 'Negative scalars reverse direction; |−0.5| = 0.5 squishes.' },
    { q: 'Why is tip-to-tail a sensible definition of addition?', o: ['It matches doing one movement and then another', 'It is the only way to make arrows meet', 'It keeps the vectors the same length', 'It is just a convention with no reason'], a: 0, e: 'Each vector is a step. Step along v, then w: same place as stepping along v + w.' },
    { q: 'Which describes the mathematician’s view of vectors?', o: ['Anything with a sensible notion of adding and scaling', 'Only arrows in 2D or 3D', 'Only lists of real numbers', 'Points in space'], a: 0, e: 'That abstraction returns in the last chapter as vector spaces.' }
  ]
},
{
  id: 'span', n: 2, title: 'Linear combinations, span, and basis vectors', short: 'Span & basis',
  idea: 'Coordinates are scalars that scale basis vectors. Everything you can reach by scaling and adding is the span.',
  arc: 'The chapter re-reads coordinates: (3, −2) is “3 times î plus −2 times ĵ”. That one shift makes the choice of î and ĵ visible as a <i>choice</i>, and Grant immediately shows another pair of basis vectors that also reaches every point (a seed for chapter 13). He then names the operation, linear combination, offers a memorable reason for the word “linear” (fix one scalar, vary the other, the tip traces a line), and defines span. The convention “collections of vectors = points” lets him show spans as lines and planes. In 3D the third vector either lies on the sheet spanned by the first two or sweeps that sheet through all of space. That leads to linear dependence and the closing puzzle about the technical definition of a basis.',
  widgets: [['span2D'], ['span3D']],
  keys: ['A linear combination av + bw scales each vector and adds the results.', 'The span is the set of all linear combinations, i.e. everything reachable with addition and scaling.', 'Two 2D vectors span the whole plane unless they line up (then a line) or are both zero (then just the origin).', 'Vectors are linearly dependent when one is redundant (it is a combination of the others); otherwise independent.', 'A basis of a space is a set of linearly independent vectors that spans it.'],
  traps: ['Three 3D vectors can be pairwise non-parallel and still dependent: they might all lie in one plane.', 'The span of two 3D vectors is never all of 3D.', 'Any set containing the zero vector is dependent.'],
  ponder: [
    ['Why can two non-aligned 2D vectors reach every point?', 'Draw the grid made from v and w: lines parallel to w through every multiple of v, and vice versa. Because v and w point in different directions those lines cross everywhere, so every point lies on exactly one crossing. Algebraically you’re solving two equations in two unknowns with nonzero determinant (chapter 7).'],
    ['Why is “independent + spanning” the right definition of a basis?', 'Spanning means every vector <i>has</i> coordinates. Independence means those coordinates are <i>unique</i>: if v₃ = v₁ + v₂, the vector v₁ + v₂ could be written two ways. So a basis is exactly what you need for coordinates to be a perfect translation.'],
    ['If you choose three random vectors in 3D, why are they almost certainly independent?', 'For them to be dependent the third has to land exactly on the plane spanned by the first two, a set of zero volume. In high dimensions this gets stronger still: random vectors are not only independent but nearly perpendicular.']
  ],
  beyond: `<p><b>Redundant features.</b> If one column of your data is a linear combination of others (price in dollars and price in euros), the feature set is dependent. Linear regression then has no unique answer, the same non-uniqueness as a dependent “basis”.</p><p><b>What a layer can say.</b> Every output of y = Wx lies in the span of W’s columns. If that span is low-dimensional, the layer can only express a few directions no matter what the input is, which is the idea behind low-rank adapters (chapter 7).</p>`,
  quiz: [
    { q: 'What is the span of (1, 2) and (−2, −4)?', o: ['The line y = 2x', 'The whole plane', 'Just the origin', 'The line y = −2x'], a: 0, e: '(−2, −4) = −2·(1, 2), so everything reachable lies on that one line.' },
    { q: 'Three 3D vectors that all lie in one plane are…', o: ['Linearly dependent', 'Linearly independent', 'A basis of 3D', 'Impossible'], a: 0, e: 'One of them is in the span of the other two.' },
    { q: 'Fix a and let b vary in a·v + b·w. The tip traces…', o: ['A line through a·v, parallel to w', 'A circle', 'The whole plane', 'A line through the origin'], a: 0, e: 'That is Grant’s mnemonic for the word “linear”.' },
    { q: 'Adding a vector that is already in the span…', o: ['Leaves the span unchanged', 'Doubles the span', 'Always makes the span 3D', 'Shrinks the span'], a: 0, e: 'It unlocks nothing new: it’s redundant.' },
    { q: 'What do the coordinates (3, −2) mean in this chapter’s language?', o: ['3î + (−2)ĵ', '3 + (−2)', 'The point 3 units from (−2, 0)', 'î·ĵ = −6'], a: 0, e: 'Coordinates are scalars applied to basis vectors.' }
  ]
},
{
  id: 'linear-transformations', n: 3, title: 'Linear transformations and matrices', short: 'Linear transformations',
  idea: 'A matrix is a transformation of space, recorded by where the basis vectors land.',
  arc: 'Grant calls this the one topic that makes everything else click. “Transformation” is chosen over “function” to suggest <i>movement</i>: watch every point of the grid slide to its output. Linear means lines stay lines and the origin stays put, and he shows three counterexamples, the sneakiest of which only bends diagonal lines. The key consequence of grid lines staying parallel and evenly spaced: v = −1î + 2ĵ must land on −1(where î lands) + 2(where ĵ lands). So four numbers describe the whole map, and packaging them as columns gives a matrix. Matrix-vector multiplication is then <i>derived</i> as a linear combination of columns rather than memorized. He closes by going backwards (matrix → picture) and by noting that dependent columns squish the plane onto a line.',
  widgets: [['transformLab', { M: [[1, 3], [-2, 0]], v: [-1, 2], det: false, toggles: ['showV', 'det', 'fan'] }]],
  keys: ['Linear transformation: grid lines stay parallel and evenly spaced, and the origin stays fixed.', 'It is completely determined by where the basis vectors land.', 'Matrix columns are those landing spots: column 1 = where î goes, column 2 = where ĵ goes.', 'Av = x·(column 1) + y·(column 2). In general [a b; c d](x, y) = (ax + by, cx + dy).', 'Every matrix you meet can be read as a transformation of space.'],
  traps: ['Rows are not landing spots; columns are.', 'Translation (shifting everything) is not linear: it moves the origin.', 'Keeping horizontal and vertical lines straight is not enough; all lines must stay straight.'],
  ponder: [
    ['Picture the matrix [1 3; 2 1] before checking it in the lab.', 'î goes to (1, 2) (up and right), ĵ goes to (3, 1) (mostly right). The two land fairly close together, so the grid gets sheared into thin parallelograms. det = 1 − 6 = −5: areas grow 5× and the plane flips (ĵ ends up to the right of î). Try the “[1 3; 2 1]” preset.'],
    ['Why must v land on −1·(î’s landing spot) + 2·(ĵ’s landing spot)?', 'Because v is defined by that combination and the transformation preserves the grid’s structure: “go −1 along the î-direction, then 2 along the ĵ-direction” still describes the path after the grid has moved. Formally this is additivity + scaling (chapter 16).'],
    ['What does a matrix with linearly dependent columns do?', 'Both basis vectors land on one line, so every combination does too: the whole plane is squished onto that line (the span of the columns). Chapter 6 will measure this as determinant 0.']
  ],
  beyond: `<p><b>A neural-network layer, read column by column.</b> In y = Wx, column j of W is where input feature j lands in the output space. An embedding lookup is literally “where does basis vector eⱼ land?”: multiplying W by a one-hot vector picks out column j.</p><p><b>Why networks need nonlinearities.</b> Linear maps keep grid lines straight. Without an activation function between them, any stack of layers is still a single linear map (chapter 4) and could never bend the space enough to separate tangled data.</p>`,
  quiz: [
    { q: 'î lands on (2, 1) and ĵ lands on (−1, 3). The matrix is…', o: ['[2 −1; 1 3]', '[2 1; −1 3]', '[1 2; 3 −1]', '[−1 2; 3 1]'], a: 0, e: 'Landing spots become the columns.' },
    { q: 'Which map is linear?', o: ['(x, y) ↦ (3x − y, 2y)', '(x, y) ↦ (x + 1, y)', '(x, y) ↦ (x², y)', '(x, y) ↦ (xy, y)'], a: 0, e: 'Every output coordinate is a fixed combination ax + by.' },
    { q: '[0 −1; 1 0] is…', o: ['A 90° counterclockwise rotation', 'A reflection', 'A shear', 'A 90° clockwise rotation'], a: 0, e: 'î ↦ (0, 1) and ĵ ↦ (−1, 0).' },
    { q: 'Columns (1, 2) and (2, 4) mean the transformation…', o: ['Squishes the plane onto a line', 'Rotates the plane', 'Doubles every area', 'Is the identity'], a: 0, e: 'The columns are dependent, so all outputs lie on their one-dimensional span.' },
    { q: '[a b; c d] applied to (x, y) is…', o: ['(ax + by, cx + dy)', '(ax + cy, bx + dy)', '(ab + xy, cd + xy)', '(ax, dy)'], a: 0, e: 'x·(a, c) + y·(b, d).' }
  ]
},
{
  id: 'matrix-multiplication', n: 4, title: 'Matrix multiplication as composition', short: 'Matrix multiplication',
  idea: 'Multiplying matrices means applying one transformation after another. Read right to left.',
  arc: 'After a recap, Grant composes a rotation and a shear and finds the single matrix for the combined effect by following î and ĵ to their final spots. Because writing it out looks like a product, he names it one. Then the twist: this reads right to left, like function notation. A numeric example (M₁ = [1 −2; 1 0], M₂ = [0 2; 1 0]) shows how to get the product without animation: push each column of the right matrix through the left one. The general symbol-heavy version follows, with a plea to understand before memorizing. Two payoffs: order matters (shear-then-rotate vs rotate-then-shear look different) and associativity is “trivial” once you think in transformations.',
  widgets: [['compose']],
  keys: ['AB means “apply B first, then A”.', 'Column k of AB = A × (column k of B): where the k-th basis vector lands after B, pushed through A.', 'In general AB ≠ BA: order matters.', '(AB)C = A(BC) because both mean “C, then B, then A”.'],
  traps: ['Reading products left to right.', 'Assuming matrices commute because numbers do.', 'Thinking associativity needs a long algebraic proof.'],
  ponder: [
    ['Prove that matrix multiplication is associative in one sentence.', 'Both (AB)C and A(BC) describe applying C, then B, then A to space, so they are the same transformation and hence the same matrix.'],
    ['Find two different non-identity 2×2 matrices that do commute.', 'Two rotations (rotating 30° then 60° = 60° then 30°), two diagonal matrices (scaling axes independently), or any matrix and its own powers. Geometric reason: their actions don’t interfere.'],
    ['What is the inverse of AB?', 'B⁻¹A⁻¹. To undo “B then A” you first undo A, then undo B, like taking off shoes before socks.']
  ],
  beyond: `<p><b>Order of evaluation is a performance choice.</b> (AB)x and A(Bx) are equal, but the first costs n³ operations and the second n². Low-rank adapters (LoRA) rely on this: they compute B(Ax) instead of ever forming the big matrix BA.</p><p><b>Backprop is a product of matrices.</b> The chain rule multiplies Jacobians. Multiplying them right to left vs left to right is the difference between forward-mode and reverse-mode autodiff, and reverse mode wins when there’s one loss and millions of parameters.</p><p><b>Deep linear nets collapse.</b> W₃W₂W₁ is a single matrix, the reason activations go between layers.</p>`,
  quiz: [
    { q: 'Which matrix means “apply A, then B”?', o: ['BA', 'AB', 'A + B', 'A⁻¹B'], a: 0, e: 'The first transformation sits on the right.' },
    { q: 'Rotate 90° counterclockwise, then shear [1 1; 0 1]. The combined matrix is…', o: ['[1 −1; 1 0]', '[0 −1; 1 1]', '[1 1; 1 0]', '[0 1; −1 1]'], a: 0, e: 'Shear · Rotation: î ends at (1, 1), ĵ at (−1, 0), the video’s answer.' },
    { q: 'Column 2 of AB equals…', o: ['A times column 2 of B', 'B times column 2 of A', 'Row 2 of A times B', 'Column 2 of A plus column 2 of B'], a: 0, e: 'Follow ĵ: B sends it to B’s column 2, then A acts.' },
    { q: 'Is AB = BA for all matrices?', o: ['No', 'Yes', 'Only for 3×3', 'Only when both are invertible'], a: 0, e: 'Shear and rotation already disagree.' },
    { q: 'Why is (AB)C = A(BC)?', o: ['Both mean C, then B, then A', 'Because matrix entries are numbers', 'Because AB = BA', 'It is not true in general'], a: 0, e: 'Same three transformations, same order.' }
  ]
},
{
  id: '3d-transformations', n: 5, title: 'Three-dimensional linear transformations', short: '3D transformations',
  idea: 'Everything carries over to 3D: three basis vectors, nine numbers, the same column rules.',
  arc: 'A short footnote. The 3D grid moves with lines parallel and evenly spaced; it’s cleaner to watch only î, ĵ and the new k̂. Their landing spots fill the three columns of a 3×3 matrix. The example is a 90° rotation about the y-axis (î ↦ (0, 0, −1), ĵ stays, k̂ ↦ (1, 0, 0)). Matrix-vector and matrix-matrix products work exactly as before, and Grant leaves you an exercise: work out what 3×3 multiplication must look like by reasoning about successive transformations.',
  widgets: [['transform3D']],
  keys: ['A 3D linear transformation is determined by where î, ĵ, k̂ land: nine numbers.', 'Mv = x·(column 1) + y·(column 2) + z·(column 3).', 'A product of 3×3 matrices is still “right one first”, column by column.'],
  traps: ['Mixing up which axis a rotation is “about” vs “toward”.', 'Expecting 3D rotations to commute like 2D ones do; they don’t.'],
  ponder: [
    ['Derive the (i, j) entry of a 3×3 product AB.', 'Column j of AB = A·(column j of B) = Σₖ Bₖⱼ·(column k of A). Its i-th coordinate is Σₖ Aᵢₖ Bₖⱼ: the familiar row-times-column rule, now with a reason.'],
    ['Hold a book. Rotate 90° about the vertical axis, then 90° about a horizontal one. Now reset and do it in the other order.', 'The book ends up in different orientations. 3D rotations do not commute, which is why robotics and graphics care so much about the order of composed rotations.']
  ],
  beyond: `<p><b>Graphics pipelines.</b> Games and renderers compose model, view and projection matrices for every vertex. Translation isn’t linear in 3D, so graphics uses 4×4 matrices on (x, y, z, 1): in 4D a translation becomes a shear, which <i>is</i> linear. It’s a neat trick for making a non-linear operation fit the matrix machinery.</p><p><b>Rotations in ML.</b> Rotary position embeddings (RoPE) in transformers rotate pairs of coordinates by angle-dependent 2×2 rotations, a block-diagonal matrix built from this chapter’s pieces.</p>`,
  quiz: [
    { q: 'How many numbers describe a linear transformation of 3D space?', o: ['9', '3', '6', '27'], a: 0, e: 'Three landing spots × three coordinates.' },
    { q: 'The rotation 90° about the z-axis (x toward y) is…', o: ['[0 −1 0; 1 0 0; 0 0 1]', '[1 0 0; 0 0 −1; 0 1 0]', '[0 0 1; 0 1 0; −1 0 0]', '[0 1 0; −1 0 0; 0 0 1]'], a: 0, e: 'î ↦ ĵ, ĵ ↦ −î, k̂ stays.' },
    { q: 'Columns of a 3×3 matrix are…', o: ['Where î, ĵ, k̂ land', 'The x, y, z coordinates of one vector', 'Three rotation angles', 'Where the rows land'], a: 0, e: 'Same as 2D.' },
    { q: 'Do 3D rotations commute in general?', o: ['No', 'Yes', 'Only about the z-axis', 'Only for 90° angles'], a: 0, e: 'Try the book experiment.' }
  ]
},
{
  id: 'determinant', n: 6, title: 'The determinant', short: 'Determinant',
  idea: 'The determinant is the factor by which a transformation scales areas (or volumes), with a sign for orientation.',
  arc: 'Grant starts with measurement: [3 0; 0 2] turns the unit square into a 2×3 rectangle (area 6), while a shear keeps it at area 1. Then the key leap: whatever happens to one grid square happens to all of them, and any blob is approximated by tiny squares, so one number scales <i>every</i> area. That number is the determinant. Zero means space is squished to a line or point, which becomes vital later. Then he “confesses”: determinants can be negative, measuring orientation flips (ĵ ending up to the right of î). Sliding î toward ĵ makes negative values feel natural. In 3D it’s volume of the parallelepiped and the right-hand rule. The ad − bc formula gets only a sketch: understanding beats computation. Leave with the puzzle: why is det(M₁M₂) = det(M₁)det(M₂)?',
  widgets: [['transformLab', { M: [[3, 0], [0, 2]], det: true, blob: true, showV: false, title: 'Area scaling lab', sub: 'The yellow square and the purple blob always scale by the same factor: the determinant.', toggles: ['det', 'blob', 'showV'], presetList: [['[3 0; 0 2]: area 6', [[3, 0], [0, 2]]], ['Shear: area 1', [[1, 1], [0, 1]]], ['[1 2; 1 −1]: det −3', [[1, 2], [1, -1]]], ['Squish to a line', [[1, 2], [0.5, 1]]], ['Rotate 90°', [[0, -1], [1, 0]]], ['Shrink by ½', [[0.5, 0], [0, 1]]]] }], ['orientation'], ['adbc'], ['transform3D', { M: [[1, 0.5, 0], [0, 1, 0.3], [0.2, 0, 1.5]], title: 'Determinant in 3D', sub: 'The unit cube becomes a parallelepiped. Its volume is det.' }]],
  keys: ['det(A) = factor by which A scales every area (2D) or volume (3D).', 'det = 0 ⇔ space is squished into a lower dimension ⇔ the columns are linearly dependent.', 'Negative determinant ⇔ orientation is flipped; |det| still gives the scaling.', 'For 2×2: det[a b; c d] = ad − bc.', 'det(AB) = det(A)·det(B).'],
  traps: ['det(A + B) is not det A + det B.', 'det(kA) = kⁿ det A for an n×n matrix, not k·det A.', 'Only square matrices have determinants.'],
  ponder: [
    ['Explain det(M₁M₂) = det(M₁)det(M₂) in one sentence.', 'Applying M₂ scales every area by det(M₂), then applying M₁ scales every area by det(M₁), so the combined transformation scales areas by the product.'],
    ['Why does det = 0 in 3D mean the columns are dependent?', 'The columns are where î, ĵ, k̂ land, so the output space is their span. Zero volume means that span is flat (a plane, line or point), which means one column lies in the span of the others.'],
    ['Where does the b·c term in ad − bc come from?', 'Use the “ad − bc” lab: the bounding rectangle (a + b)(c + d) minus two triangles of area ac/2, two of bd/2 and two rectangles of bc leaves ad − bc. The bc term measures how much the parallelogram is squished diagonally.']
  ],
  beyond: `<p><b>Normalizing flows and the change-of-variables formula.</b> When a generative model transforms simple noise z into data x = f(z), densities change by |det| of the Jacobian: probability gets diluted where space is stretched. Flows design layers with triangular Jacobians because their determinant is just the product of the diagonal.</p><p><b>Determinants are a bad singularity test in practice.</b> 0.1·I in 100 dimensions has det 10⁻¹⁰⁰ yet is perfectly well behaved. Numerical work uses condition numbers and singular values instead.</p><p><b>Preview:</b> det equals the product of the eigenvalues (chapter 15).</p>`,
  quiz: [
    { q: 'det[3 0; 0 2] = ?', o: ['6', '5', '1', '0'], a: 0, e: 'The unit square becomes a 3×2 rectangle.' },
    { q: 'det(A) = −2 means…', o: ['Areas double and orientation flips', 'Areas halve', 'Areas shrink by 2', 'A is not invertible'], a: 0, e: '|det| scales, the sign tells you about flipping.' },
    { q: 'det A = 3, det B = −2. det(AB) = ?', o: ['−6', '1', '−5', '6'], a: 0, e: 'Area factors multiply.' },
    { q: 'A 3×3 matrix with det 0…', o: ['Squishes space onto a plane, line or point', 'Is a rotation', 'Flips orientation', 'Has three independent columns'], a: 0, e: 'Zero volume ⇔ lower-dimensional output.' },
    { q: 'det of the shear [1 1; 0 1]?', o: ['1', '0', '2', '−1'], a: 0, e: 'Same base, same height: area preserved.' }
  ]
},
{
  id: 'inverse-matrices', n: 7, title: 'Inverse matrices, column space and null space', short: 'Inverse, rank, null space',
  idea: 'Solving Ax = v means finding the input that lands on v. Whether you can depends on how much A squishes space.',
  arc: 'Grant skips computation (Gaussian elimination is elsewhere) and focuses on intuition. A linear system, with only scaled and added variables, packages into Ax = v, which means: which vector does A move onto v? If det ≠ 0 there is exactly one, found by playing the transformation backwards, a transformation in its own right called A⁻¹ (rotate back, shear the other way), with A⁻¹A = I. If det = 0 there’s no inverse: you can’t unsquish a line, since a function can’t send one input to many outputs. Solutions might still exist if v happens to lie on the squished output. That motivates <b>rank</b> (dimensions of the output), <b>column space</b> (the span of the columns, i.e. all outputs) and <b>null space</b> (everything that lands on zero), the full solution set when v = 0.',
  widgets: [['system'], ['rank3D']],
  keys: ['Ax = v asks: which input does A send to v?', 'det A ≠ 0 ⇒ A⁻¹ exists and x = A⁻¹v is the unique solution.', 'Rank = number of dimensions in the output = dimension of the column space.', 'Column space = span of the columns = set of all possible outputs.', 'Null space (kernel) = all vectors sent to 0. Extra fact: rank + dim(null space) = number of columns.'],
  traps: ['“No inverse” does not mean “no solution”: you might be lucky and have v in the column space.', 'When solutions exist for singular A, there are infinitely many: one solution plus anything in the null space.', 'A⁻¹ only makes sense for square matrices with det ≠ 0.'],
  ponder: [
    ['If x₀ solves Ax = v, describe every solution.', 'x₀ + n for any n in the null space: A(x₀ + n) = Ax₀ + An = v + 0. Geometrically the solution set is the null space shifted to pass through x₀.'],
    ['Why is the inverse of a rotation the opposite rotation, and the inverse of a shear the opposite shear?', 'A⁻¹ is “play A backwards”. Rewinding a counterclockwise turn is a clockwise turn; rewinding “push ĵ right by 1” is “push ĵ left by 1”.'],
    ['A 3×3 matrix squishes space onto a line. How big is its null space?', 'A plane. Two dimensions are crushed, so a 2D family of inputs lands on the origin: 1 + 2 = 3.']
  ],
  beyond: `<p><b>Low-rank fine-tuning.</b> LoRA replaces a weight update ΔW (d×d) with BA where A is r×d and B is d×r for tiny r. The update’s column space is at most r-dimensional: you’re betting the useful change lives in a small subspace.</p><p><b>When v is off the column space: least squares.</b> Real data rarely lands exactly on the column space. The best you can do is project v onto it, which leads to the normal equations AᵀAx = Aᵀv, i.e. linear regression.</p><p><b>Never compute A⁻¹ just to solve.</b> Libraries solve Ax = v by factorization (LU, QR): faster and numerically stabler than forming the inverse.</p>`,
  quiz: [
    { q: 'A is a 90° counterclockwise rotation. A⁻¹ is…', o: ['A 90° clockwise rotation', 'A itself', 'A reflection', 'It has no inverse'], a: 0, e: 'Play it backwards.' },
    { q: 'A 3×3 matrix has rank 2. Its null space is…', o: ['A line', 'A plane', 'Just 0', 'All of 3D'], a: 0, e: '3 − 2 = 1 dimension gets crushed.' },
    { q: 'The column space of A is…', o: ['The set of all outputs Ax', 'The set of inputs sent to 0', 'The first column', 'The rows of A'], a: 0, e: 'It’s the span of the columns.' },
    { q: 'det A = 0. How many solutions can Ax = v have?', o: ['None or infinitely many', 'Exactly one', 'Exactly two', 'Always none'], a: 0, e: 'Depends on whether v lies in the column space.' },
    { q: 'For a full-rank 2×2 matrix, which vectors land on 0?', o: ['Only the zero vector', 'A line of vectors', 'Every vector', 'None, not even 0'], a: 0, e: 'Nothing gets crushed.' }
  ]
},
{
  id: 'nonsquare-matrices', n: 8, title: 'Nonsquare matrices as transformations between dimensions', short: 'Nonsquare matrices',
  idea: 'An m×n matrix takes n-dimensional inputs to m-dimensional outputs. Columns count the inputs, rows count the outputs.',
  arc: 'Another footnote, prompted by comments. Grant shows 2D inputs and 3D outputs side by side rather than morphing one into the other: they live in genuinely different spaces. A 3×2 matrix (example [2 0; −1 1; −2 1]) sends the plane to a plane slicing through 3D, still full rank. A 2×3 squashes 3D onto 2D. A 1×2 sends the plane to the number line; here “linear” means evenly spaced dots stay evenly spaced. That 1×2 case leads into the next chapter.',
  widgets: [['nonsquare']],
  keys: ['m×n matrix: n columns (input dimension), m rows (output dimension).', 'A 3×2 matrix embeds the plane as a plane in 3D (its column space).', 'A 2×3 matrix must crush at least one dimension: its null space is never just 0.', 'AB is defined only when B’s output dimension equals A’s input dimension.'],
  traps: ['Reading the size as columns×rows.', 'Trying to invert a nonsquare matrix: it can’t be a two-way translation.'],
  ponder: [
    ['What does multiplying a 2×3 by a 3×2 mean geometrically?', '(2×3)(3×2) is 2×2: start in 2D, lift into 3D, then project back to 2D. Composition still reads right to left; the inner dimension 3 is the intermediate space.'],
    ['Can a 3×2 matrix be invertible?', 'No. Its outputs form at most a plane, so most of 3D is never reached, so there’s no full inverse. (A left inverse that recovers the input from the output can exist.)']
  ],
  beyond: `<p><b>Read a transformer by its shapes.</b> The embedding matrix maps one-hot tokens (vocab-size) to d_model. Each attention head’s W_Q, W_K, W_V maps d_model → d_head (a 2×3-style squash to a smaller space). The MLP goes d → 4d → d, and the unembedding maps d_model → vocab logits. Each matrix’s shape tells you which two spaces it connects.</p>`,
  quiz: [
    { q: 'A 2×3 matrix maps…', o: ['3D to 2D', '2D to 3D', '2D to 2D', '6D to 1D'], a: 0, e: '3 columns = 3 input dimensions; 2 rows = 2 output coordinates.' },
    { q: '(3×2)(2×4) has size…', o: ['3×4', '2×2', '4×3', 'undefined'], a: 0, e: 'Start in 4D, go to 2D, then to 3D.' },
    { q: 'Can a 2×3 matrix send only 0 to 0?', o: ['No, something must be crushed', 'Yes, if full rank', 'Only if it’s a rotation', 'Yes, always'], a: 0, e: '3 dimensions can’t fit into 2 without loss.' },
    { q: '[3 −1] applied to (2, 5) is…', o: ['1', '11', '(6, −5)', '−1'], a: 0, e: '3·2 + (−1)·5 = 1.' }
  ]
},
{
  id: 'dot-products', n: 9, title: 'Dot products and duality', short: 'Dot products',
  idea: 'Dotting with a vector is the same as applying a linear map to the number line. Every such map is secretly a vector.',
  arc: 'Grant explains why dot products come so late: the standard version needs only vectors, but the <i>real</i> meaning needs transformations. First the standard story: multiply matching coordinates and add, or project w onto v and multiply lengths, with sign telling direction. Two puzzles drive the rest. Why is the asymmetric projection picture symmetric? (Equal lengths give a mirror image; scaling either vector scales the result the same way under both views.) And why does “multiply coordinates and add” have anything to do with projection? To answer it, he studies linear maps from 2D to the number line: they’re 1×2 matrices, which look like vectors tipped on their side. Then the beautiful part: place a copy of the number line diagonally along a unit vector û, project onto it, and by symmetry î lands on ûₓ and ĵ on û<sub>y</sub>. So projecting <i>is</i> dotting with û. This correspondence is duality.',
  widgets: [['dot'], ['duality']],
  keys: ['v·w = v₁w₁ + v₂w₂ (+ …): pair up, multiply, add.', 'Geometrically: (signed length of w’s projection onto v) × |v|. Same as |v||w|cos θ.', 'Positive: generally same direction. Zero: perpendicular. Negative: generally opposite.', 'Every linear map from n-D to the number line is “dot with some vector” (a 1×n matrix tipped up).', 'Duality: the vector is a shorthand for the transformation.'],
  traps: ['The dot product of a vector with itself is length squared, not length.', 'v·w = 0 doesn’t mean either is zero; it means perpendicular.', 'Order doesn’t matter for dot products (unlike cross products).'],
  ponder: [
    ['Why does scaling v by 2 double v·w under both projection pictures?', 'Projecting w onto v: the projection length is unchanged, the vector you project onto doubles. Projecting v onto w: the projection doubles, the target stays. Either way the product doubles, so the two pictures agree.'],
    ['A linear map sends î to 1 and ĵ to −2. Where does (4, 3) go?', '4·1 + 3·(−2) = −2. That’s the 1×2 matrix [1 −2] times (4, 3), identical to the dot product (1, −2)·(4, 3).'],
    ['Why does projecting î onto û’s line give ûₓ?', 'Both are unit vectors, so “project î onto the line through û” is the mirror image of “project û onto the x-axis”, which is just û’s x-coordinate. Toggle “Symmetry argument” in the duality lab.']
  ],
  beyond: `<p><b>Attention is dot products.</b> A transformer scores how much token i attends to token j with qᵢ·kⱼ/√d. Each query vector is dual to a linear “relevance meter” on keys.</p><p><b>Linear classifiers.</b> “Dot with w, then threshold” is a linear map to the number line; the weight vector w is its dual. Final logits are dot products of the last hidden state with each token’s unembedding vector.</p><p><b>Gradients are covectors.</b> The derivative of a loss is naturally a linear map from parameter changes to loss changes, a 1×n row. Turning it into a vector you can step along is duality in action.</p>`,
  quiz: [
    { q: '(1, 2)·(3, 4) = ?', o: ['11', '10', '(3, 8)', '14'], a: 0, e: '1·3 + 2·4.' },
    { q: 'v·w < 0 means…', o: ['They point in generally opposite directions', 'They are perpendicular', 'One is zero', 'They are parallel and the same way'], a: 0, e: 'The projection points backwards.' },
    { q: 'For a unit vector û, û·x is…', o: ['The signed length of x projected onto û’s line', 'The angle between them', 'Always positive', 'The area they span'], a: 0, e: 'That’s the diagonal number-line picture.' },
    { q: 'Duality says a linear map from 2D to numbers is…', o: ['The same as dotting with a particular vector', 'Always a projection onto the x-axis', 'Not representable by a matrix', 'A 2×1 matrix'], a: 0, e: 'Tip its 1×2 matrix upright to get the vector.' },
    { q: 'Nonzero v and w with v·w = 0 are…', o: ['Perpendicular', 'Parallel', 'Equal', 'Opposite'], a: 0, e: 'The projection of one onto the other is zero.' }
  ]
},
{
  id: 'cross-products', n: 10, title: 'Cross products', short: 'Cross products',
  idea: 'The 2D cross product is the signed area of the parallelogram. The 3D cross product is a vector with that area as its length, perpendicular to both.',
  arc: 'This is the standard introduction; the deeper “why” comes next chapter. In 2D: v × w is the area of the parallelogram they span, positive when v is to the right of w (because î × ĵ should be +1). Order matters: swapping flips the sign. Computing it is a determinant (put v and w as columns), which works because that matrix moves the unit square onto exactly this parallelogram. Play with it: more perpendicular means bigger, and tripling v triples the result. The true 3D cross product returns a vector whose length is the parallelogram area and whose direction is perpendicular, chosen by the right-hand rule (2k̂ × 2ĵ = −4î). Its formula is the strange determinant with î, ĵ, k̂ in the first column, which students are often told is “just a notational trick”.',
  widgets: [['cross2D'], ['cross3D']],
  keys: ['2D: v × w = det[v w] = signed parallelogram area.', '3D: v × w is perpendicular to v and w, with length = parallelogram area.', 'Direction: right-hand rule (forefinger v, middle finger w, thumb = v × w).', 'Antisymmetric: w × v = −(v × w). Linear: (3v) × w = 3(v × w).'],
  traps: ['v × w = 0 for parallel vectors (including v × v).', 'Using your left hand.', 'The 3D cross product of two vectors is a vector, not a number.'],
  ponder: [
    ['Why is v × w biggest when v and w are perpendicular?', 'Area = base × height = |v|·(component of w perpendicular to v). With lengths fixed, the perpendicular component is largest when w is fully perpendicular.'],
    ['Why is the 2D cross product the determinant of [v w]?', 'That matrix sends î to v and ĵ to w, so it carries the unit square (area 1, positive orientation) onto the v, w parallelogram. The determinant is the signed area it ends up with.']
  ],
  beyond: `<p><b>Orientation tests run the world of geometry code.</b> The sign of a 2D cross product tells whether a point is left or right of a line. Convex hulls, polygon triangulation and backface culling in graphics all reduce to this one determinant.</p><p><b>Physics and graphics.</b> Torque (r × F), angular momentum and surface normals (for lighting) are 3D cross products.</p><p><b>Generalization.</b> A binary cross product that returns a vector only works in 3D (and, oddly, 7D). The general idea is the wedge product of exterior algebra, where “signed area” is the primary object.</p>`,
  quiz: [
    { q: '(2, 0) × (0, 3) in 2D = ?', o: ['6', '−6', '0', '5'], a: 0, e: 'det[2 0; 0 3] = 6; (2, 0) is to the right of (0, 3).' },
    { q: 'w × v compared to v × w is…', o: ['Its negative', 'The same', 'Perpendicular to it', 'Twice as long'], a: 0, e: 'Swapping columns negates a determinant.' },
    { q: 'î × ĵ = ?', o: ['k̂', '−k̂', '0', '1'], a: 0, e: 'Right-hand rule; it defines positive orientation.' },
    { q: '|v × w| equals…', o: ['The area of the parallelogram spanned by v and w', 'v·w', '|v| + |w|', 'The volume of a cube'], a: 0, e: 'Length = area.' },
    { q: 'v × v = ?', o: ['0', '|v|²', 'v', '1'], a: 0, e: 'A flat parallelogram has zero area.' }
  ]
},
{
  id: 'cross-products-extended', n: 11, title: 'Cross products in the light of linear transformations', short: 'Cross product, deeper',
  idea: 'det[x v w] is a linear function of x, so it equals p · x for one vector p. Computationally p is the î ĵ k̂ trick; geometrically it’s the perpendicular vector with length = area.',
  arc: 'Grant connects the cross-product computation to its geometry using duality. Plan: define a linear map from 3D to the number line using v and w, then find its dual vector. Extrapolating the 2D cross product naively gives a function of three vectors (the signed volume), but make the first vector a variable (x, y, z) and you get f(x) = det[x v w], a linear map. So some p satisfies p·x = f(x). Computationally: expand the determinant, collect the coefficients of x, y, z. That’s exactly what plugging in î, ĵ, k̂ does. Geometrically: volume = base area × height perpendicular to the base, and “project onto a perpendicular line, then multiply by a length” is a dot product with a perpendicular vector whose length is the area. Both approaches describe the same dual vector, so they must agree.',
  widgets: [['crossDual']],
  keys: ['f(x) = det[x v w] (signed volume) is linear in x.', 'By duality f(x) = p·x for a unique p, and p = v × w.', 'The î, ĵ, k̂ “trick” is just collecting the coefficients of x, y, z.', 'p·x = (area of v, w parallelogram) × (height of x above it).'],
  traps: ['Thinking the î, ĵ, k̂ determinant is meaningless: it is a bookkeeping device for coefficients.', 'Forgetting the sign: orientation of (x, v, w) by the right-hand rule decides it.'],
  ponder: [
    ['Show that p is perpendicular to v without any geometry.', 'p·v = f(v) = det[v v w] = 0, since a matrix with two equal columns squishes space flat. Same for w.'],
    ['Why is f linear? Use only determinant facts.', 'Volume = base area (fixed by v and w) × perpendicular height of x, and height is the projection of x onto a fixed line, which is linear in x. Equivalently: the determinant is linear in each column separately.']
  ],
  beyond: `<p><b>Cofactors are dual vectors.</b> Expanding any determinant along a column writes it as a dot product: the cofactors form the dual vector of “replace this column and take det”. Stack those and you get the adjugate, and A⁻¹ = adj(A)/det(A). That is Cramer’s rule (next chapter) in matrix form.</p><p><b>Scalar triple product.</b> u·(v × w) = det[u v w] is the go-to formula for volumes and for testing whether three vectors are coplanar (it’s 0).</p>`,
  quiz: [
    { q: 'f(x) = det[x v w] (v, w fixed) is a map from…', o: ['3D to the number line, and linear', '3D to 3D', 'the number line to 3D', '3D to the number line, but nonlinear'], a: 0, e: 'It returns a signed volume and is linear in x.' },
    { q: 'The dual vector of f is…', o: ['v × w', 'v + w', 'v·w', 'x'], a: 0, e: 'That’s the whole point of the chapter.' },
    { q: 'Why is p perpendicular to v?', o: ['f(v) = det[v v w] = 0', 'By definition of the right-hand rule', 'Because v is a unit vector', 'Because det is linear'], a: 0, e: 'Two equal columns make zero volume.' },
    { q: 'Geometrically p·x equals…', o: ['The signed volume of the parallelepiped on x, v, w', 'The area of v, w', 'The length of x', 'The angle between v and w'], a: 0, e: 'Area × perpendicular height.' }
  ]
},
{
  id: 'cramers-rule', n: 12, title: 'Cramer’s rule, explained geometrically', short: 'Cramer’s rule',
  idea: 'Encode each unknown coordinate as a signed area or volume. The transformation scales every area by det(A), so measure it in the output and divide.',
  arc: 'Grant is upfront: Gaussian elimination is faster, so treat this as a “cultural excursion” that ties determinants to linear systems. The setup is a 2×2 system. A tempting wrong idea: coordinates are dot products with î and ĵ, so maybe dot products survive the transformation. They don’t, except for orthonormal transformations (rotations), where solving is just taking dot products with the columns. So he looks for a description of coordinates that <i>does</i> survive. The parallelogram spanned by î and (x, y) has signed area y; the one spanned by (x, y) and ĵ has area x. In 3D, volumes with two basis vectors give each coordinate. After A, every area is multiplied by det(A), and the transformed parallelogram is spanned by known vectors (a column of A and v). Divide by det(A): that’s Cramer’s rule. He checks with numbers and urges you to do the 3D case yourself.',
  widgets: [['cramer']],
  keys: ['Signed area of (î, x) = y; signed area of (x, ĵ) = x. In 3D, volumes give each coordinate.', 'Every area scales by det(A), including these.', 'xᵢ = det(Aᵢ)/det(A), where Aᵢ is A with column i replaced by v.', 'Orthonormal A (preserves dot products): xᵢ = (column i)·v.'],
  traps: ['Replace the column, not the row.', 'Only valid when det(A) ≠ 0.', 'Not an efficient algorithm for large systems.'],
  ponder: [
    ['Generalize to 3D: what is z?', 'z = signed volume of the parallelepiped on î, ĵ and (x, y, z). After A, it’s spanned by column 1, column 2 and v, with volume det(A)·z. So z = det[col₁ col₂ v]/det(A). Same for x and y with the replaced column in their slot.'],
    ['Why are dot products preserved exactly for rotations?', 'Rotations keep every length and angle, and v·w = |v||w|cos θ only depends on those. Such matrices satisfy QᵀQ = I, so Q⁻¹ = Qᵀ and solving Qx = v is just x = Qᵀv: dot products with the columns.']
  ],
  beyond: `<p><b>Why orthonormal bases are loved.</b> If your basis is orthonormal, finding coordinates is “dot with each basis vector”. No system to solve. Fourier coefficients and PCA projections are exactly this.</p><p><b>Cost.</b> Cramer’s rule with cofactor expansion is factorial time. Even computing each determinant by elimination gives O(n⁴), versus O(n³) for elimination directly. It is a beautiful idea, not a solver.</p>`,
  quiz: [
    { q: 'Signed area of the parallelogram on î and (x, y)?', o: ['y', 'x', 'xy', '1'], a: 0, e: 'Base 1 along î, height y.' },
    { q: 'After applying A, that area becomes…', o: ['det(A)·y', 'y', 'y/det(A)', 'det(A) + y'], a: 0, e: 'All areas scale by the same factor.' },
    { q: 'So y = ?', o: ['det[col₁ v] / det A', 'det[v col₂] / det A', 'v·col₂', 'det A / det[col₁ v]'], a: 0, e: 'Measure the output parallelogram, divide.' },
    { q: 'Transformations that preserve dot products are…', o: ['Orthonormal (rigid rotations, maybe with reflection)', 'Shears', 'Any invertible matrix', 'Projections'], a: 0, e: 'No stretching or squishing.' }
  ]
},
{
  id: 'change-of-basis', n: 13, title: 'Change of basis', short: 'Change of basis',
  idea: 'Coordinates are a language set by a choice of basis. A translates Jennifer’s language into ours, A⁻¹ does the reverse, and A⁻¹MA is M spoken in her language.',
  arc: 'Coordinates encode hidden assumptions (which way is “first”, how long is “one”), all packed into î and ĵ. Enter Jennifer, whose basis is b₁ = (2, 1), b₂ = (−1, 1). To her those are (1, 0) and (0, 1); our (3, 2) is her (5/3, 1/3). Grids are constructs; only the origin is shared. Translating her (−1, 2) into ours is −1·b₁ + 2·b₂ = (−4, 1): multiplication by the matrix whose columns are her basis. Grant admits this felt backwards to him (the matrix moves <i>our grid onto hers</i> yet translates <i>her numbers into ours</i>) and resolves it: it turns our misreading of her coordinates into the vector she meant. The inverse goes the other way. Finally, a 90° rotation in her language is A⁻¹MA (translate in, transform, translate out), which he calls “mathematical empathy”.',
  widgets: [['changeBasis']],
  keys: ['A = [b₁ b₂] (her basis in our coordinates) converts her coordinates → ours.', 'A⁻¹ converts our coordinates → hers.', 'A transformation M (ours) becomes A⁻¹MA in her language. Read right to left: hers → ours → apply M → back to hers.', 'Space has no built-in grid; only the origin is canonical.'],
  traps: ['A moves our grid to hers geometrically, but translates numbers from her language to ours: it feels backwards.', 'Translating M’s columns into her language is not enough; you must also feed it her vectors.', 'A⁻¹MA vs AMA⁻¹ depends on which way A translates. Check it on a vector.'],
  ponder: [
    ['Why is it A⁻¹MA and not AMA⁻¹?', 'Feed it a vector in her language. A turns it into ours, M acts in our language, A⁻¹ translates the result back to hers. Right to left: A first, then M, then A⁻¹.'],
    ['What stays the same in every coordinate system?', 'Anything geometric: the determinant (area scaling), the trace, eigenvalues. A⁻¹MA and M share all of these, so these are properties of the transformation itself, not of the language.']
  ],
  beyond: `<p><b>PCA is a change of basis.</b> Rotate into the eigenbasis of the data’s covariance matrix; the new coordinates are the principal components, ordered by variance.</p><p><b>Interpretability.</b> The “neuron basis” of a network’s activations is just one coordinate system. Features a model uses often aren’t aligned with individual neurons (superposition), so researchers look for better bases, e.g. with sparse autoencoders. This chapter is the language for that search.</p><p><b>Similarity.</b> Matrices related by A⁻¹MA are called similar: same transformation, different language.</p>`,
  quiz: [
    { q: 'Jennifer’s basis: b₁ = (2, 1), b₂ = (−1, 1). Her (1, 1) in our coordinates is…', o: ['(1, 2)', '(2, 1)', '(3, 0)', '(1, 0)'], a: 0, e: 'b₁ + b₂ = (2 − 1, 1 + 1).' },
    { q: 'To convert our coordinates into hers, multiply by…', o: ['A⁻¹', 'A', 'Aᵀ', 'A²'], a: 0, e: 'A goes hers → ours.' },
    { q: 'Our transformation M, written in her language, is…', o: ['A⁻¹MA', 'AMA⁻¹', 'MA', 'A⁻¹M'], a: 0, e: 'Translate in, transform, translate out.' },
    { q: 'Which quantity is the same in every basis?', o: ['The determinant', 'The top-left entry', 'The first column', 'The sum of all entries'], a: 0, e: 'Area scaling is geometric, not linguistic.' }
  ]
},
{
  id: 'eigenvalues', n: 14, title: 'Eigenvectors and eigenvalues', short: 'Eigenvectors',
  idea: 'Eigenvectors are the vectors that stay on their own span; eigenvalues are how much they stretch. In an eigenbasis the transformation is just scaling.',
  arc: 'Grant argues eigen-confusion usually comes from shaky foundations (transformations, determinants, systems, change of basis), so this chapter leans on all of them. With [3 1; 0 2], most vectors get knocked off their span, but the x-axis stretches by 3 and the line through (−1, 1) stretches by 2. Those are the eigenvectors and eigenvalues. A 3D rotation’s eigenvector is its axis, with λ = 1. Then the algebra: Av = λv becomes (A − λI)v = 0, which needs A − λI to squish space, so det(A − λI) = 0. Turning a λ “knob” makes this visual. Examples: the rotation has λ² + 1 (no real eigenvectors), the shear only λ = 1 on the x-axis, scaling by 2 makes every vector an eigenvector. Finally the eigenbasis: if eigenvectors span the space, change to that basis and the matrix becomes diagonal, so powers like A¹⁰⁰ are easy. The video ends with a puzzle; it’s in the Fibonacci lab below.',
  widgets: [['transformLab', { M: [[3, 1], [0, 2]], fan: true, eigen: true, showV: false, title: 'Who stays on their span?', sub: 'Yellow vectors stay on their own line: those are eigenvectors.', toggles: ['fan', 'eigen', 'showV', 'det'], presetList: [['[3 1; 0 2]', [[3, 1], [0, 2]]], ['[2 2; 1 3]', [[2, 2], [1, 3]]], ['Rotate 90°', [[0, -1], [1, 0]]], ['Shear', [[1, 1], [0, 1]]], ['Scale by 2', [[2, 0], [0, 2]]], ['Reflect y = x', [[0, 1], [1, 0]]], ['Flip one axis [−1 0; 0 2]', [[-1, 0], [0, 2]]]] }], ['lambdaKnob'], ['powers'], ['fibonacci']],
  keys: ['Av = λv with v ≠ 0: v stays on its span and gets scaled by λ.', 'Find λ from det(A − λI) = 0; then find v from (A − λI)v = 0.', 'Rotations (other than 0° and 180°) have no real eigenvectors; shears have only one line.', 'Eigenbasis ⇒ the matrix in that basis is diagonal with the eigenvalues: P⁻¹AP = D.', 'Then Aⁿ = PDⁿP⁻¹, so powers are just powers of the eigenvalues.'],
  traps: ['The zero vector is never an eigenvector (but 0 can be an eigenvalue).', 'A repeated eigenvalue might come with only one line of eigenvectors (shear).', 'Complex eigenvalues signal rotation-like behavior, not an error.'],
  ponder: [
    ['The end-of-video puzzle: compute Aⁿ for A = [0 1; 1 1].', 'Powers of A produce Fibonacci numbers: Aⁿ = [Fₙ₋₁ Fₙ; Fₙ Fₙ₊₁]. Its eigenvalues are φ = (1 + √5)/2 and ψ = (1 − √5)/2 with eigenvectors (1, φ) and (1, ψ). Diagonalize, raise φ and ψ to the n, change back, and you get Binet’s formula Fₙ = (φⁿ − ψⁿ)/√5. Check it in the Fibonacci lab above.'],
    ['Why do eigenvectors of different eigenvalues have to be independent?', 'If v₂ = cv₁, then Av₂ = cλ₁v₁ = λ₁v₂, so v₂ would have eigenvalue λ₁ too. One vector, one stretch factor: contradiction unless λ₁ = λ₂.'],
    ['What does an eigenvalue of 0 mean?', 'Av = 0·v = 0: a whole direction gets crushed, so A is singular (det 0) and v is in the null space.']
  ],
  beyond: `<p><b>Training stability.</b> For gradient descent on a quadratic loss, each eigen-direction of the Hessian updates independently by a factor (1 − ηλ). It converges only if η < 2/λ_max. Sharp directions (big λ) limit your learning rate.</p><p><b>RNNs and depth.</b> Repeatedly applying the same matrix multiplies each eigen-component by λⁿ: |λ| > 1 explodes, |λ| < 1 vanishes. Hence exploding/vanishing gradients.</p><p><b>PageRank, Markov chains, PCA.</b> Steady states are eigenvectors with λ = 1 (try the power-iteration lab). PCA uses eigenvectors of the covariance matrix.</p><p><b>Next step: SVD.</b> Every matrix, even nonsquare, is rotate → stretch → rotate. The singular values are square roots of the eigenvalues of AᵀA.</p>`,
  quiz: [
    { q: 'Av = λv with v ≠ 0 means…', o: ['v stays on its own span, scaled by λ', 'v is rotated by λ degrees', 'v is in the null space', 'A is diagonal'], a: 0, e: 'That’s the definition, geometrically.' },
    { q: 'Eigenvalues of [3 1; 0 2]?', o: ['3 and 2', '3 and 1', '1 and 2', '5 and 6'], a: 0, e: '(3 − λ)(2 − λ) = 0.' },
    { q: 'Real eigenvectors of a 90° rotation?', o: ['None', 'The x-axis', 'Every vector', 'The line y = x'], a: 0, e: 'λ² + 1 = 0 has no real roots.' },
    { q: 'In an eigenbasis, the transformation’s matrix is…', o: ['Diagonal, with the eigenvalues on the diagonal', 'The identity', 'Upper triangular with zeros on the diagonal', 'Always symmetric'], a: 0, e: 'Each basis vector just gets scaled.' },
    { q: 'An eigenvalue of 0 means…', o: ['A crushes that direction; det A = 0', 'A is the identity', 'The eigenvector is 0', 'A is a rotation'], a: 0, e: 'Av = 0 for a nonzero v.' }
  ]
},
{
  id: 'quick-eigen', n: 15, title: 'A quick trick for computing eigenvalues', short: 'Quick eigenvalue trick',
  idea: 'For 2×2 matrices, λ = m ± √(m² − p), where m is the mean of the diagonal and p is the determinant.',
  arc: 'Aimed at people who already know eigenvalues, this video invites you to rediscover a shortcut from three facts: the trace equals the sum of the eigenvalues (so their mean equals the mean of the diagonal), the determinant equals their product, and two numbers with mean m and product p are m ± √(m² − p) (a difference of squares). Examples: [8 4; 2 6] gives 7 ± 3, [3 1; 4 1] gives 2 ± √5, [2 7; 1 8] gives 5 ± 4. A detour through the Pauli spin matrices of quantum mechanics shows where the shortcut really shines: combinations aσₓ + bσ_y + cσ_z with a² + b² + c² = 1 have mean 0 and product −1, so λ = ±1 at a glance. He closes by noting this is just a meaning-carrying version of the quadratic formula.',
  widgets: [['quickEigen']],
  keys: ['λ₁ + λ₂ = trace = a + d, so their mean m = (a + d)/2.', 'λ₁λ₂ = det = ad − bc = p.', 'λ = m ± √(m² − p). If m² − p < 0, the eigenvalues are complex.', 'Same trick solves any x² + bx + c = 0: mean = −b/2, product = c.'],
  traps: ['Using the sum instead of the mean.', 'Forgetting the minus in ad − bc for p.', 'Applying it to 3×3 matrices (trace and det still give sum and product, but not enough to pin three roots).'],
  ponder: [
    ['Prove the trace and determinant facts.', 'det(A − λI) = λ² − (a + d)λ + (ad − bc). If the roots are λ₁, λ₂ it also equals (λ − λ₁)(λ − λ₂) = λ² − (λ₁ + λ₂)λ + λ₁λ₂. Match coefficients.'],
    ['Why must aσₓ + bσ_y + cσ_z (a² + b² + c² = 1) have eigenvalues ±1?', 'Its diagonal is (c, −c), so the mean is 0. Its determinant is −c² − (a − bi)(a + bi) = −(a² + b² + c²) = −1. So λ = 0 ± √(0 + 1) = ±1.']
  ],
  beyond: `<p><b>Stability of 2D systems at a glance.</b> For x′ = Ax, trace and determinant classify everything: stable iff trace < 0 and det > 0; it spirals iff m² < p (complex eigenvalues). Momentum in optimizers can be studied as exactly this kind of 2D system per eigen-direction.</p>`,
  quiz: [
    { q: 'Eigenvalues of [5 2; 2 5]?', o: ['7 and 3', '5 and 5', '10 and 21', '2 and 8'], a: 0, e: 'm = 5, p = 21: 5 ± √4.' },
    { q: 'Sum of the eigenvalues of [4 1; 7 −2]?', o: ['2', '−15', '10', '1'], a: 0, e: 'Trace = 4 + (−2).' },
    { q: 'm² − p < 0 means…', o: ['Complex eigenvalues (rotation-like)', 'A repeated eigenvalue', 'Both eigenvalues negative', 'det = 0'], a: 0, e: 'Negative under the square root.' },
    { q: 'The Pauli matrices all have eigenvalues…', o: ['±1', '0 and 1', '±i', '1 and 1'], a: 0, e: 'Mean 0, product −1.' }
  ]
},
{
  id: 'abstract-vector-spaces', n: 16, title: 'Abstract vector spaces', short: 'Abstract vector spaces',
  idea: 'Anything you can add and scale, following eight rules, is a vector space. Functions are vectors, the derivative is a linear transformation, and it has a matrix.',
  arc: 'Grant returns to “what are vectors?”. Lists feel concrete, yet determinants and eigenvectors don’t care about coordinates, which suggests something deeper. Functions make the case: you add them pointwise and scale their outputs, like coordinates but infinitely many. So linear algebra’s tools should apply. A transformation of functions (an operator) like the derivative is linear if it satisfies <b>additivity</b> and <b>scaling</b>; the grid-lines picture was these two properties in 2D. With the basis 1, x, x², x³, … polynomials get coordinates, and the derivative becomes an infinite matrix with 1, 2, 3, … on the off-diagonal (try x³ + 5x² + 4x + 5). Dot products and eigenvectors have function analogues (inner products, eigenfunctions). Mathematicians make all this safe with eight axioms, an interface: prove things from the axioms and they hold for arrows, lists, functions or “π creatures”. The mathematician’s answer to “what is a vector?” is to ignore the question.',
  widgets: [['functions'], ['derivMatrix'], ['linearityTester']],
  keys: ['Vector space: a set with addition and scaling that obey the eight axioms.', 'Linear transformation: L(v + w) = L(v) + L(w) and L(cv) = cL(v).', 'The derivative is linear; in the basis 1, x, x², … it is a matrix.', 'Any linear map has a matrix once you choose a basis: column k = image of basis vector k.', 'Concepts translate: dot product ↔ inner product, eigenvector ↔ eigenfunction.'],
  traps: ['f ↦ f + 1 is not linear (it doesn’t send 0 to 0).', 'Polynomials of degree exactly n are not a vector space; degree at most n are.', 'Infinite-dimensional spaces need care (convergence), but the intuition carries over.'],
  ponder: [
    ['Find an eigenfunction of d/dx.', 'e^{λx}: its derivative is λe^{λx}, the same function scaled by λ. Every real λ is an eigenvalue. This is why exponentials dominate the theory of linear differential equations.'],
    ['Build the derivative matrix for polynomials of degree ≤ 3.', 'Differentiate each basis function: 1 ↦ 0, x ↦ 1, x² ↦ 2x, x³ ↦ 3x². Their coordinates are the columns: [0 1 0 0; 0 0 2 0; 0 0 0 3; 0 0 0 0].'],
    ['The eight axioms. Which one fails for “vectors (x, y) with x ≥ 0”?', AXIOMS.map((a, k) => `${k + 1}. ${a}`).join('<br>') + '<br><br>Closure under scaling fails: (1, 0) is in the set but −1·(1, 0) is not, so axiom 4 (additive inverses) has nothing to point to.']
  ],
  beyond: `<p><b>Fourier series.</b> Sines and cosines form an orthogonal basis for (nice) functions, with the inner product ⟨f, g⟩ = ∫fg. Computing a Fourier coefficient is “dot with a basis vector” (chapter 12’s orthonormal shortcut).</p><p><b>Quantum mechanics.</b> States are vectors in a function space, observables are linear operators, and measured values are eigenvalues (the Pauli matrices of chapter 15).</p><p><b>Neural networks.</b> Networks of a fixed shape aren’t a vector space of functions (adding two of them needs a wider net), but a linear combination of fixed features is. That’s kernel methods and random features, and the “neural tangent kernel” view of wide networks.</p>`,
  quiz: [
    { q: 'Derivative of x³ + 5x² + 4x + 5 in coordinates (1, x, x², x³)?', o: ['(4, 10, 3, 0)', '(5, 4, 5, 1)', '(0, 4, 10, 3)', '(4, 5, 3, 0)'], a: 0, e: '3x² + 10x + 4.' },
    { q: 'Is f ↦ f + 1 linear?', o: ['No', 'Yes', 'Only for polynomials', 'Only if f(0) = 0'], a: 0, e: 'It sends the zero function to 1.' },
    { q: 'Why do mathematicians use the axioms?', o: ['So results apply to every vector space at once', 'Because arrows don’t work', 'To make computation faster', 'Because lists are wrong'], a: 0, e: 'An interface between the theory and new examples.' },
    { q: 'An eigenfunction of d/dx is…', o: ['e^{λx}', 'x²', 'sin x', 'ln x'], a: 0, e: 'd/dx e^{λx} = λe^{λx}.' },
    { q: 'Coordinates of 4x⁷ − 5x² in the power basis start with…', o: ['(0, 0, −5, 0, 0, 0, 0, 4, …)', '(4, −5, 0, …)', '(−5, 4, …)', '(0, −5, 0, 4, …)'], a: 0, e: 'Slot k holds the coefficient of xᵏ.' }
  ]
}
];
