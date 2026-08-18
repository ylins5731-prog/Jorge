import * as BABYLON from "@babylonjs/core";

// ===================================================================
// PARÂMETROS QUE VOCÊ PODE ALTERAR NESTE ARQUIVO:
const INTERVALO_MS = 2000;   // a cada quantos ms chega um novo valor
const VALOR_MIN = 20;        // valor mínimo simulado (ex.: 20°C)
const VALOR_MAX = 90;        // valor máximo simulado (ex.: 90°C)
const LIMITE_ALARME = 75;    // acima disso, o indicador fica vermelho
// ===================================================================

const canvas = document.getElementById("renderCanvas");
const engine = new BABYLON.Engine(canvas, true);
const painelValor = document.getElementById("valor");
const painelStatus = document.getElementById("status");

const createScene = function () {
  const scene = new BABYLON.Scene(engine);
  scene.clearColor = new BABYLON.Color4(0.09, 0.1, 0.15, 1);

  const camera = new BABYLON.ArcRotateCamera(
    "camera", -Math.PI / 2.3, Math.PI / 2.3, 5, new BABYLON.Vector3(0, 0.75, 0), scene
  );
  camera.attachControl(canvas, true);

  const light = new BABYLON.HemisphericLight("light", new BABYLON.Vector3(0, 1, 0), scene);

  // Base fixa (representa o tanque/estrutura do sensor)
  const base = BABYLON.MeshBuilder.CreateBox("base", { width: 1, height: 0.1, depth: 1 }, scene);
  base.position.y = -0.05;

  // Barra indicadora — sua altura e cor mudam a cada leitura simulada
  const barra = BABYLON.MeshBuilder.CreateBox("barra", { width: 0.4, height: 1, depth: 0.4 }, scene);
  barra.setPivotPoint(new BABYLON.Vector3(0, -0.5, 0));
  barra.position.y = 0;

  const matBarra = new BABYLON.StandardMaterial("matBarra", scene);
  barra.material = matBarra;

  // Simula a "chegada" de um novo valor do sensor (ESP32) a cada INTERVALO_MS
  function novaLeitura() {
    const valor = VALOR_MIN + Math.random() * (VALOR_MAX - VALOR_MIN);
    const alturaRelativa = (valor - VALOR_MIN) / (VALOR_MAX - VALOR_MIN); // 0 a 1
    barra.scaling.y = Math.max(0.05, alturaRelativa * 2);

    const emAlarme = valor >= LIMITE_ALARME;
    matBarra.diffuseColor = emAlarme
      ? new BABYLON.Color3(0.85, 0.2, 0.2)
      : new BABYLON.Color3(0.2, 0.75, 0.35);

    painelValor.textContent = valor.toFixed(1);
    painelStatus.textContent = emAlarme ? "ALARME — acima do limite" : "Normal";
    painelStatus.style.color = emAlarme ? "#ff6b6b" : "#8be28b";
  }

  novaLeitura();
  setInterval(novaLeitura, INTERVALO_MS);

  return scene;
};

const scene = createScene();

engine.runRenderLoop(function () {
  scene.render();
});

window.addEventListener("resize", function () {
  engine.resize();
});
