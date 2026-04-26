function checkServer(){

  fetch("/join")
  .then(res=>res.json())
  .then(data=>{

    if(data.status === "success"){
      document.getElementById("status").innerText =
        "✅ Connected! Players: " + data.users;

      document.getElementById("gameBox").style.display="block";
    }

    else if(data.status === "overload"){
      window.location.href = "overload.html";
    }

    else if(data.status === "recovering"){
      window.location.href = "overload.html";
    }

  });
}

checkServer();


// ===== GAME =====
let random = Math.floor(Math.random()*10)+1;

function check(){
  let value = document.getElementById("guess").value;

  if(value == random){
    document.getElementById("result").innerText = "🎉 Correct!";
  } else {
    document.getElementById("result").innerText = "❌ Try again";
  }
}