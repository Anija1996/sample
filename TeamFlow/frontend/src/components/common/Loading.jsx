
function Loading({ message = "Loading..." }) {
  return (
    <div className="loading-screen">
      <div className="loading-spinner" />
      <p>{message}</p>
    </div>
  );
}

export default Loading;
