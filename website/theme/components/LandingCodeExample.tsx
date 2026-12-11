export function LandingCodeExample() {
  return (
    <div className="code-window">
      <pre>
        <code>
          <span className="purple">import</span>
          {" { Option } "}
          <span className="purple">from</span> <span className="green">"byenull"</span>
          {";\n\n"}
          <span className="muted">// A lookup may not return a value</span>
          {"\n"}
          <span className="purple">const</span>
          {" findUser = Option."}
          <span className="blue">fn</span>
          {"((id: "}
          <span className="orange">string</span>
          {") =>\n  users."}
          <span className="blue">find</span>
          {"((user) => user.id === id),\n);\n\n"}
          <span className="purple">const</span>
          {" name = Option."}
          <span className="blue">pipe</span>
          {"(\n  "}
          <span className="blue">findUser</span>
          {"("}
          <span className="green">"u1"</span>
          {"),\n  Option."}
          <span className="blue">map</span>
          {"((user) => user.name),\n  Option."}
          <span className="blue">unwrap</span>
          {"("}
          <span className="green">"Anonymous"</span>
          {"),\n);"}
        </code>
      </pre>
    </div>
  );
}
