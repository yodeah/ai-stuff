// Chapter order is topological: prerequisites precede their dependents.
export const prerequisites = [[],[],[0,1],[0],[1,3],[4],[2],[2]];
const smoothing = ['An Empirical Study of Smoothing Techniques for Language Modeling','Chen & Goodman · 1996','https://aclanthology.org/P96-1041/'];
const attention = ['Attention Is All You Need','Vaswani et al. · 2017','https://arxiv.org/abs/1706.03762'];
export const readings = [
 ['Neural Machine Translation of Rare Words with Subword Units','Sennrich, Haddow & Birch · 2016','https://aclanthology.org/P16-1162/','Read the abstract, then examine how splitting rare words into reusable pieces extends the word-level lookup in this lab.'],
 ['A Neural Probabilistic Language Model','Bengio et al. · 2003','https://jmlr.org/papers/v3/bengio03a.html','Find the network diagram. Trace one input into the hidden layer, then into the output scores. Each set of connections is a matrix like the routing grid.'],
 [...smoothing,'Start with the introduction. Look for what happens to a count-based estimate when a word pair never occurs in training. Try finding a zero cell in the lab.'],
 ['Efficient Estimation of Word Representations in Vector Space','Mikolov et al. · 2013','https://arxiv.org/abs/1301.3781','Read the abstract and find the CBOW and skip-gram diagrams. Ask what training signal could make a word vector useful beyond encoding its ID.'],
 [...attention,'Look at scaled dot-product attention in section 3.2.1. Match the scores, softmax shares, and weighted combination to the three steps in the workbench.'],
 [...attention,'Follow one decoder block in Figure 1. Locate masked attention, the feed-forward layer, and the paths around them. Our teaching block uses fixed internal weights and trains its output head.'],
 ['The Curious Case of Neural Text Degeneration','Holtzman et al. · ICLR 2020','https://arxiv.org/abs/1904.09751','Read the abstract. The paper compares decoding strategies, including nucleus sampling. Use our temperature control to explore another way to reshape the same predictions.'],
 [...smoothing,'Look at how the authors compare smoothing methods on test data. Their cross-entropy metric evaluates the probability assigned to the observed word. Our lab tracks whether that word ranks first.']
];
// Each item has a prompt, choices, the correct choice index, and feedback.
export const placement = [
 ['In “bell bell”, how many distinct word IDs are needed?',['One','Two','Four'],0,'Both occurrences use the same vocabulary entry.'],
 ['Source A supplies 3 units with weight 2. Source B supplies 1 with weight 4. What reaches the receiver?',['6','10','12'],1,'Add the two weighted contributions: 3 × 2 + 1 × 4 = 10.'],
 ['After “lamp”, you observe “dims” three times and “glows” once. What probability does the count model give “dims”?',['1/3','1/2','3/4'],2,'Three of the four observed successors are dims.'],
 ['Two occurrences share a word ID but occupy different positions. Which coordinates change in this lab?',['Word coordinates','Position coordinates','Both pairs'],1,'Identity coordinates depend on the ID. Position coordinates depend on the index.'],
 ['A causal head is predicting from token 2 (indices start at 0). Which positions may it mix?',['Only 2','0, 1, 2','All positions'],1,'It can use the current position and its past. Future tokens would reveal information unavailable during generation.'],
 ['A model assigns 25% to the observed target. In the output-head update, what is target indicator minus prediction?',['0.25','−0.25','0.75'],2,'The observed token has indicator 1, so its error term is 1 − 0.25.'],
 ['How does a temperature below one affect unequal positive next-word probabilities?',['Favors the largest more strongly','Makes them equal','Reverses their ranking'],0,'Raising probabilities to a power above one and normalizing increases the ratio between larger and smaller entries.'],
 ['You repeatedly tune temperature using a test set. What should you use for the final estimate?',['The best score seen','A fresh untouched test set','The training examples'],1,'The old test set influenced your choices and now serves as validation data.']
];
export const checks = [
 [['Encode “lamp bell lamp” with IDs assigned on first use.',['0, 1, 2','0, 1, 0','1, 0, 1'],1,'Lamp reuses ID 0 on its second occurrence.'],['What must travel with saved token IDs?',['The vocabulary mapping','A fresh random seed','Only the sentence length'],0,'The mapping gives each integer its original token.']],
 [['The input is [0, 1]. The weight rows are [2, 1] and [1, 3]. Which output appears?',['[2, 1]','[3, 4]','[1, 3]'],2,'Only the second source contributes.'],['A matrix has 3 input rows and 5 receiver columns. How many output values?',['3','5','15'],1,'Each output is a sum down one receiver column.']],
 [['How many neighboring pairs occur in a five-token excerpt?',['4','5','10'],0,'Each token except the last starts one pair.'],['Which cells change when “bell rings” is appended after “lamp”?',['Only bell → rings','lamp → bell and bell → rings','All cells in the bell row'],1,'Count the boundary pair as well as the new internal pair.']],
 [['Replace a word with another known ID at the same index. Which pair stays fixed?',['Word pair','Neither','Position pair'],2,'The position function still receives the same index.'],['What would make a learned embedding capture useful context?',['Sorting IDs','Updating its coordinates using a training objective','Increasing the ID by one'],1,'Updates can shape coordinates to improve predictions on examples.']],
 [['Visible values are 2 and 6 with shares 0.25 and 0.75. What is their mixture?',['4','5','8'],1,'0.25 × 2 + 0.75 × 6 = 5.'],['How many visible pairs are scored across four causal positions?',['4','16','10'],2,'The rows have 1 + 2 + 3 + 4 eligible entries.']],
 [['Why add the input vector back after attention?',['Provide a direct path for its information','Count tokens','Select a random word'],0,'The residual connection preserves a direct contribution from the input.'],['With three candidates and zero output weights, what is each initial probability?',['0','1/3','1'],1,'Equal scores give equal softmax shares that sum to one.']],
 [['A distribution is [0.2, 0.8]. A draw of 0.6 picks which entry?',['First','Second','Neither'],1,'The first interval ends at 0.2. The second extends to one.'],['With temperature 1, what happens to the original normalized shares?',['They reverse','They double','They stay the same'],2,'The exponent is one and their sum already equals one.']],
 [['The model gets 6/10 correct and the baseline 7/10. Which had higher accuracy?',['Model','Baseline','Equal'],1,'The baseline achieved 70% versus 60% on this set.'],['Why keep related copies of a story in the same data split?',['Avoid testing on near-duplicates of training examples','Make all stories equally long','Remove punctuation'],0,'Near-duplicates can reward memorization and inflate the estimate of generalization.']]
];
export const guides = [
 ['Hugging Face · Tokenizers','https://huggingface.co/learn/llm-course/chapter2/4','Compare word, character, and subword tokenization.'],
 ['Dive into Deep Learning · Linear Algebra','https://d2l.ai/chapter_preliminaries/linear-algebra.html','Work through dot products and matrix multiplication.'],
 ['Jurafsky & Martin · N-gram Language Models (PDF)','https://web.stanford.edu/~jurafsky/slp3/3.pdf','Follow how neighboring-word counts become conditional probabilities.'],
 ['Google ML Crash Course · Embeddings','https://developers.google.com/machine-learning/crash-course/embeddings','Explore what distances between learned vectors can represent.'],
 ['Dive into Deep Learning · Attention Scoring and Masking','https://d2l.ai/chapter_attention/attention-scoring.html','Trace how masking changes which positions receive weight.'],
 ['Dive into Deep Learning · The Transformer Block','https://d2l.ai/chapter_transformers/transformer-block.html','Trace the shapes through attention, residual paths, and feed-forward layers.'],
 ['Hugging Face · Generation strategies','https://huggingface.co/docs/transformers/generation_strategies','Compare greedy next-token selection with sampling.'],
 ['Google ML Crash Course · Dividing the original dataset','https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets','Decide which examples belong in training, validation, and testing.']
];
