# Agent instructions

This repo keeps a trace of Devin's thinking as it changes direction. Git history is that trace, so follow these rules for every commit:

1. **Commit with each change.** Make one logical change per commit, so `git blame` points at a commit that explains that line. Don't batch unrelated changes into one commit. When a diff already mixes several changes, split it into separate commits by hunk (`git apply --cached` with selected hunks).
   - The message is a short imperative subject, then a body that explains *why* the change was made, not just what changed.
2. **Put Devin's prompt in the message, word for word.** Quote each prompt that led to the change, typos included, under a line like `Devin's prompt (YYYY-MM-DD, <where it was written>):`. Don't paraphrase or tidy it.
3. **Attached or pasted documents go in the commit, not the message.** When Devin shares a Markdown file or a long pasted document, commit it as a file and reference its path from the message.
4. **Don't rewrite the trace.** When Devin changes direction, add a new commit that records the new direction and its prompt. Don't amend or squash earlier commits.
5. **Use git blame when a line is unclear.** Run `git blame -L <line>,<line> <file>` and read the commit that introduced it, including its prompt.
