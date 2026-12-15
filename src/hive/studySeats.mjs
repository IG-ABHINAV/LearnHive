// Shared with the geometry builder: 4 banks of 4 upholstered seats.
export const banks = [[-2,-2],[2,-2],[-2,0],[2,0]]
export const chairPitch = .671
const cinema = banks.flatMap(([cx,cz], bank) => Array.from({length:4},(_,i) => {
  const x=cx+(i-1.5)*chairPitch, z=cz-13-.065
  return {
    id:(bank<2?'A':'B')+(1+i+4*(bank%2)), room:'classroom', x,z,
    yaw:Math.atan2(x,17.14+z), pitch:Math.atan2(1.2,Math.hypot(x,17.14+z)),
  }
}))

// Desk and courtyard stools share dimensions and placement with hit targets
// and walking collisions. Leave a clear centre aisle and a path to each desk.
export const stools = [
  ...[-1,1].flatMap((side,row)=>[-14.22,-11.84].map((x,i)=>({
    id:'Desk '+(1+2*row+i),room:'library',x,z:side*2.09,yaw:side<0?0:Math.PI,pitch:-.5,
  }))),
  ...[-2,2].map((z,i)=>({id:'Console '+(i+1),room:'studio',x:15,z:z+.98,yaw:0,pitch:-.26})),
  ...[-1,1].map((s,i)=>({id:'Terrace '+(i+1),room:'garden',x:s*3.84,z:10.26,yaw:s*2.35,pitch:.05})),
]
export const seats = [...cinema,...stools]

export function nearestSeat(room,player){
  let best,range=1.53
  for(const seat of seats){
    if(seat.room!==room)continue
    const distance=Math.hypot(player.x-seat.x,player.z-seat.z)
    if(distance<range){best=seat;range=distance}
  }
  return best
}
