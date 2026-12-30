# Distribution notes

This package distributes AIBeat command binaries and selected usage examples.
The public documentation/SDK repository is a projection, not a public mirror of
all internal product source or history. Distribution here does not grant new
licenses or change existing third-party terms.

AgentBeat includes the JavaScript and Python SDK source (SDK version 1.0.0).
SDK source and package metadata retain their existing notices. Framework adapters
may require additional framework packages; those frameworks are not bundled.

PromptBeat and AgentBeat ship as pure-Go native binaries with zero Node.js,
Python, or Promptfoo runtime dependencies.
THIRD-PARTY.json inventories compiled Go module dependencies;
licenses/ contains the collected Go dependency and toolchain notices.

No raw benchmark datasets, production credentials, model weights or real model
results are included. The local probe uses fixed Target/Judge responses and is
only a protocol integration example. Review the applicable source/data/model
licenses before importing external datasets or running real evaluations.
