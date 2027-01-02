-- DucraMapper · Ducratif | GTA VI 1.0.2.1 / VISE 1.2.2
local mapping = {
[1]={id=1,model="prop_am_chair_wood_01a",x=-2925.4,y=-6499.31,z=4.0085,rx=0,ry=0,rz=-90,dynamic=false,preview=false},
[2]={id=2,model="prop_am_chair_wood_01a",x=-2923.4,y=-6499.31,z=4.0085,rx=0,ry=0,rz=90,dynamic=false,preview=false}
}
local editor = mapping == nil
local call, valid = vise.native.call, vise.native.handle_valid
local live, queued, rejected = {}, {}, {}
local desired = mapping or {}
local session = tostring(vise.time.now()) .. "-" .. tostring(math.floor(vise.time.clock()*1000))
local serial, count, elapsed, report = 0, 0, 0, 0
local x,y,z,heading = 0,0,0,0
local lastError = ""
local function exists(h)
    return valid(h) and call("ENTITY::DOES_ENTITY_EXIST","h->b",h)
end
local function remove(h)
    if exists(h) then
        call("OBJECT::DELETE_OBJECT","buf->",buffer.fromstring(h))
    end
end
local function apply(h,item)
    call("ENTITY::FREEZE_ENTITY_POSITION","h,b->",h,true)
    call("ENTITY::SET_ENTITY_COLLISION","h,b,b,b->",h,not item.preview,true,false)
    call("ENTITY::SET_ENTITY_COORDS_NO_OFFSET","h,v3,b,b,b,f32->",h,item.x,item.y,item.z,false,false,false,0)
    call("ENTITY::SET_ENTITY_ROTATION","h,v3,i32,b->",h,math.rad(item.rx),math.rad(item.ry),math.rad(item.rz),2,true)
    call("ENTITY::SET_ENTITY_DYNAMIC","h,b->",h,item.dynamic)
    call("ENTITY::FREEZE_ENTITY_POSITION","h,b->",h,not item.dynamic)
    if item.dynamic then call("PHYSICS::ACTIVATE_PHYSICS","h->",h) end
end
local function changed(a,b)
    return a.model~=b.model or a.x~=b.x or a.y~=b.y or a.z~=b.z
        or a.rx~=b.rx or a.ry~=b.ry or a.rz~=b.rz or a.dynamic~=b.dynamic or a.preview~=b.preview
end
local frame,cam,controlled,heldPed,locked
local pickToken,picked=0,0
local bounds={}
local function hitDistance(obj,origin,target)
    local box=bounds[obj.model]
    if not box then
        local a,b=buffer.create(32),buffer.create(32)
        call("MISC::GET_MODEL_DIMENSIONS","u64,buf,buf->",vise.mm3_64(obj.model),a,b)
        box={}
        for i=1,3 do
            box[i]=buffer.readf32(a,4*(i-1))-.025
            box[i+3]=buffer.readf32(b,4*(i-1))+.025
        end
        bounds[obj.model]=box
    end
    local function localPoint(p)
        return {call("ENTITY::GET_OFFSET_FROM_ENTITY_GIVEN_WORLD_COORDS","h,v3->v3",obj.h,p[1],p[2],p[3])}
    end
    local a,b=localPoint(origin),localPoint(target)
    local near,far=0,1
    for i=1,3 do
        local d=b[i]-a[i]
        if math.abs(d)<.00001 then
            if a[i]<box[i] or a[i]>box[i+3] then return nil end
        else
            local lo,hi=(box[i]-a[i])/d,(box[i+3]-a[i])/d
            near=math.max(near,math.min(lo,hi))
            far=math.min(far,math.max(lo,hi))
            if far<near then return nil end
        end
    end
    return near
end
local function pick(f)
    local origin={f.cx,f.cy,f.cz}
    local target={f.cx+f.x*500,f.cy+f.y*500,f.cz+f.z*500}
    local best=math.huge
    picked=0
    for id,obj in live do
        if id>0 and desired[id] and exists(obj.h) then
            local distance=hitDistance(obj,origin,target)
            if distance and distance<best then best=distance picked=id end
        end
    end
    pickToken=f.ry
    report=1
end
local expires=0
local function releaseCamera()
    if cam then
        pcall(call,"CAMERA::RENDER_SCRIPT_CAMS","b,b,i32,b,b,i32->",false,false,0,true,false,0)
        pcall(call,"CAMERA::SET_CAM_ACTIVE","i32,b->",cam,false)
        pcall(call,"CAMERA::DESTROY_CAM","i32,b->",cam,false)
    end
    if heldPed then pcall(call,"ENTITY::FREEZE_ENTITY_POSITION","h,b->",heldPed,false) end
    if controlled and live[controlled] then live[controlled].item=nil end
    controlled,heldPed,cam,locked=nil,nil,nil,nil
end
local function cameraTick()
    local f=frame
    if not f or (f.id==0 and f.rx==0) or vise.time.clock()>expires or
        not vise.native.available() or call("DLC::GET_IS_LOADING_SCREEN_ACTIVE","->b") then
        releaseCamera()
        return
    end
    local ped=call("PLAYER::PLAYER_PED_ID","->h")
    if not valid(ped) or (heldPed and ped~=heldPed) then releaseCamera() return end
    local menu=f.id==0 and f.rx==-2
    if f.id==0 and f.rx==-3 then
        if f.ry~=pickToken then pick(f) end
        return
    end
    if cam and locked~=menu then releaseCamera() end
    if controlled~=f.id and controlled and live[controlled] then live[controlled].item=nil end
    if menu and cam then return end
    if menu then
        f.cx,f.cy,f.cz=call("CAMERA::GET_GAMEPLAY_CAM_COORD","->v3")
        local pitch,roll,yaw=call("CAMERA::GET_GAMEPLAY_CAM_ROT","i32->v3",2)
        f.pitch,f.yaw=pitch,yaw
    end
    controlled=f.id
    if not cam then
        local fov=if menu then call("CAMERA::GET_GAMEPLAY_CAM_FOV","->f32") else 55
        local handle=call("CAMERA::CREATE_CAMERA_WITH_PARAMS","u32,v3,v3,f32,b,i32->i32",
            vise.joaat("DEFAULT_SCRIPTED_CAMERA"),f.cx,f.cy,f.cz,f.pitch,0,f.yaw,fov,true,2)
        if handle==0 then return end
        cam,locked=handle,menu
        call("CAMERA::SET_CAM_ACTIVE","i32,b->",cam,true)
        call("CAMERA::RENDER_SCRIPT_CAMS","b,b,i32,b,b,i32->",true,false,0,true,false,0)
        if not menu and not call("PED::IS_PED_IN_ANY_VEHICLE","h,b->b",ped,false) then
            heldPed=ped
            call("ENTITY::FREEZE_ENTITY_POSITION","h,b->",ped,true)
        end
    end
    call("CAMERA::SET_CAM_COORD","i32,v3,b->",cam,f.cx,f.cy,f.cz,false)
    call("CAMERA::SET_CAM_ROT","i32,v3,i32,b->",cam,f.pitch,0,f.yaw,2,false)
    if f.id==0 then return end
    local obj=live[f.id]
    if obj and exists(obj.h) then
        f.dynamic=false
        if not obj.item or changed(obj.item,f) then
            apply(obj.h,f)
            obj.item=f
        end
    end
end
if editor then
    vise.events.on("ducra.mapper.frame",function(data)
        if type(data)=="table" and type(data.id)=="number" then
            frame=data
            expires=vise.time.clock()+0.85
        end
    end)
    vise.events.on("ducra.mapper.sync", function(msg)
        if msg.session~=session or msg.serial<=serial then return end
        local nextSet={}
        for _,item in msg.items do
            nextSet[item.id]=item
        end
        desired,serial,rejected=nextSet,msg.serial,{}
        report=1
    end)
end
local function nearby(item,px,py,pz,limit)
    if not item then return false end
    if (item.x-px)^2+(item.y-py)^2+(item.z-pz)^2 < limit*limit then return true end
    return editor and cam and not locked and frame and
        (item.x-frame.cx)^2+(item.y-frame.cy)^2+(item.z-frame.cz)^2 < limit*limit
end
local function reject(id,model,reason)
    rejected[id]=model.." · "..reason
    vise.log("DucraMapper | "..rejected[id])
end
local function reconcile(px,py,pz)
    local busy=0
    for id,req in queued do
        local state,h=call("VISE::_CREATE_RESULT","u32->i32,h",req.token)
        if state==1 then
            busy+=1
        else
            call("VISE::_CREATE_RELEASE","u32->",req.token)
            queued[id]=nil
            local item=desired[id]
            if state==2 and valid(h) then
                if nearby(item,px,py,pz,240) and item.model==req.model then
                    live[id]={h=h,model=req.model}
                else remove(h) end
            elseif item and item.model==req.model then reject(id,req.model,"création refusée") end
        end
    end
    count=0
    for id,obj in live do
        local item=desired[id]
        if not exists(obj.h) then
            live[id]=nil
        elseif not nearby(item,px,py,pz,240) or item.model~=obj.model then
            remove(obj.h)
            if not exists(obj.h) then live[id]=nil end
        else
            if (id==0 or id~=controlled) and (not obj.item or changed(obj.item,item)) then
                apply(obj.h,item)
                obj.item=item
            end
            if not item.preview then count+=1 end
        end
    end
    for id,item in desired do
        if busy>=4 then break end
        if not live[id] and not queued[id] and not rejected[id] and nearby(item,px,py,pz,200) then
            local hash=vise.mm3_64(item.model)
            if call("STREAMING::IS_MODEL_VALID","u64->b",hash) and call("STREAMING::_IS_THIS_MODEL_AN_OBJECT","u64->b",hash) then
                local token=call("VISE::_CREATE_OBJECT_TRACKED","u64,v3,b->u32",hash,item.x,item.y,item.z,item.dynamic)
                if token~=0 then
                    queued[id]={token=token,model=item.model}
                    busy+=1
                end
            else reject(id,item.model,"modèle indisponible") end
        end
    end
end
local function update()
    if not vise.native.available() or call("DLC::GET_IS_LOADING_SCREEN_ACTIVE","->b") then return end
    local ped=call("PLAYER::PLAYER_PED_ID","->h")
    if not valid(ped) then return end
    local px,py,pz=call("ENTITY::GET_ENTITY_COORDS","h,b->v3",ped,false)
    reconcile(px,py,pz)
    if editor and report>=0.35 then
        report=0
        x,y,z=call("ENTITY::GET_OFFSET_FROM_ENTITY_IN_WORLD_COORDS","h,v3->v3",ped,0,3.5,0)
        heading=math.deg(call("ENTITY::GET_ENTITY_HEADING","h->f32",ped))
        local _,issue=next(rejected)
        local cx,cy,cz=call("CAMERA::GET_FINAL_RENDERED_CAM_COORD","->v3")
        local pitch,_,yaw=call("CAMERA::GET_FINAL_RENDERED_CAM_ROT","i32->v3",2)
        local distance=3.5*math.cos(pitch)
        vise.storage.set("state",{session=session,serial=serial,x=x,y=y,z=z,heading=heading,
            viewX=cx-math.sin(yaw)*distance,viewY=cy+math.cos(yaw)*distance,
            viewZ=cz+3.5*math.sin(pitch),viewHeading=math.deg(yaw),
            picked=picked,pickToken=pickToken,locked=locked==true,free=cam~=nil and not locked,
            camera=controlled or 0,loaded=count,preview=live[0]~=nil,error=issue or "",beat=vise.time.clock()})
    end
end
vise.on_tick(function(dt)
    if editor and (frame or cam) then
        local ok,err=pcall(cameraTick)
        if not ok then
            releaseCamera()
            frame=nil
            vise.log("DucraMapper | caméra : "..tostring(err))
        elseif not cam then frame=nil end
    end
    elapsed+=dt
    report+=dt
    if elapsed<0.10 then return end
    elapsed=0
    local ok,err=pcall(update)
    if not ok and err~=lastError then
        lastError=err
        vise.log("DucraMapper | "..tostring(err))
    end
end)
vise.on_unload(function(reason)
    releaseCamera()
    if reason=="shutdown" then return end
    for _,obj in live do pcall(remove,obj.h) end
    for _,req in queued do pcall(call,"VISE::_CREATE_RELEASE","u32->",req.token) end
end)
