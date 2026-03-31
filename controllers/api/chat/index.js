'use strict';

var request = require('request');
var nodemailer = require('nodemailer');
var fs = require('fs');
var userModel = require('../../../models/wmbbusers.js');
var chatModel = require('../../../models/chat.js');
var oneByoneModel = require('../../../models/oneByone.js');
var legalexpertsModel = require('../../../models/legalexperts.js');
var recruitmentModel = require('../../../models/recruitment.js');
var exhibitionModel = require('../../../models/exhibition.js');
var spotgoodsModel = require('../../../models/spotgoods.js');
var advantageModel = require('../../../models/advantage.js');
var contModel = require('../../../models/cont.js');
var vipModel = require('../../../models/vip.js');
var cususerchatModel = require('../../../models/cususerchat.js');
var weixin = require('../../../models/weixin.js');
var interactModel = require('../../../models/interact.js');
var perscoreModel = require('../../../models/perscore.js');
var evaluationModel = require('../../../models/evaluation.js');
var simpreplModel = require('../../../models/simprepl.js');
var marketModel = require('../../../models/market.js');
var followModel = require('../../../models/follow.js');
var enquModel = require('../../../models/selfenqu.js');

//const HTTPED='http://192.168.16.69/';
const HTTPED='http://www.wumaobang.com/';

var transporter = nodemailer.createTransport({
	host: 'smtp.mxhichina.com',
	port: 465,
	secure: true,
	auth: {
		user: 'wmbb@wumaobang.com',
		pass: '73-Vk9ff'
	}
});

var MIMEType = {
	"application/x-zip-compressed": "zip",
	"application/javascript": "js",
	"application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
	"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
	"application/pdf": "pdf",
	"text/css": "css",
	"text/plain": "txt",
	"text/html": "html",
	"text/xml": "xml",
	"image/jpeg": "jpeg",
	"image/png": "png",
	"image/gif": "gif",
	"image/svg+xml": "svg"
};

var SendCreat = function (callback) {
	const options = {
		method: 'POST',
		//url: 'http://im.codefire.cn/api/group/create',
		url: 'http://creatlink.wumaobang.com/api/group/create',
		headers: {
			token: '7543dcbd40e31922a8deeefe4b4dac2c',
			'content-type': 'multipart/form-data; boundary=---011000010111000001101001'
		},
		formData: {nickname: '物贸帮帮', bio: 'WMBB', leader: '', avatar: ''}
	};
	request(options, callback);	
};

var Sendgetlink = function (groupid, userid, nickname, avatar, callback) {  
	const options = {
		method: 'POST',
		//url: 'http://im.codefire.cn/api/group/getlink',
		url: 'http://creatlink.wumaobang.com/api/group/getlink',
		headers: {
			token: '7543dcbd40e31922a8deeefe4b4dac2c',
			'content-type': 'multipart/form-data'
		},
		formData: {group_id: groupid, uid: userid, nickname: nickname, avatar: avatar}  
	};
	request(options, callback);	
};

var SendtoWeChat = function(wxtoken,EType,stat,keyID,detailID,otherID, creatTime, str, sendcompAlia, sendname ) {
	var resObj;
	console.log('SendtoWeChat');

	var params = {};
	if (EType=='RE'&&stat=='E') {
		params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=SEnquC&keyID=" + keyID +'&detailID='+detailID +'&otherID='+otherID,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "来自"+sendcompAlia+"-"+"[现询][新消息]",
					"color": "#173177"
				},
				"keyword2": {
					"value": str, //servName+"-"+depaportName+"-"+destportName,
					"color": "#173177"
				},
				"keyword3": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm:ss'),
					"color": "#173177"
				}
			}
		};			
	}

	if (EType=='RE'&&stat=='R') {
		params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=SReplScanC&keyID=" + detailID,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "来自"+sendcompAlia+"-"+sendname+"[现询][新消息]",
					"color": "#173177"
				},
				"keyword2": {
					"value": str,  //servName+"-"+depaportName+"-"+destportName,
					"color": "#173177"
				},
				"keyword3": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm:ss'),
					"color": "#173177"
				}
			}
		};
	}

	if (EType=='ONE'&&stat=='E') {
		params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=OneByoneScan&keyID=" + keyID,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "来自"+sendcompAlia+"-"+"[帮帮对接][新消息]",
					"color": "#173177"
				},
				"keyword2": {
					"value": str, //servName+"-"+depaportName+"-"+destportName,
					"color": "#173177"
				},
				"keyword3": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm:ss'),
					"color": "#173177"
				}
			}
		};
	}

	if (EType=='ONE'&&stat=='R') {
		params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=OneByoneScan&keyID=" + keyID,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "来自"+sendcompAlia+"-"+"[帮帮对接][新消息]",
					"color": "#173177"
				},
				"keyword2": {
					"value": str,  //servName+"-"+depaportName+"-"+destportName,
					"color": "#173177"
				},
				"keyword3": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm:ss'),
					"color": "#173177"
				}
			}
		};			
	}

	if (EType=='EXM'&&stat=='E') {
		params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=exhibitionS&keyID=" + keyID,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "来自"+sendcompAlia+"-"+"[天天沙龙][新消息]",
					"color": "#173177"
				},
				"keyword2": {
					"value": str, //servName+"-"+depaportName+"-"+destportName,
					"color": "#173177"
				},
				"keyword3": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm:ss'),
					"color": "#173177"
				}
			}
		};			
	}

	if (EType=='EXM'&&stat=='R') {
		params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=exhibitionS&keyID=" + keyID,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "来自"+sendcompAlia+"-"+sendname+"[天天沙龙][新消息]",
					"color": "#173177"
				},
				"keyword2": {
					"value": str,  //servName+"-"+depaportName+"-"+destportName,
					"color": "#173177"
				},
				"keyword3": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm:ss'),
					"color": "#173177"
				}
			}
		};			
	}

	if (EType=='LE'&&stat=='E') {
		params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=legalexpertsS&keyID=" + keyID,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "来自"+sendcompAlia+"-"+sendname+"[法律保险][新消息]",
					"color": "#173177"
				},
				"keyword2": {
					"value": str, //servName+"-"+depaportName+"-"+destportName,
					"color": "#173177"
				},
				"keyword3": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm:ss'),
					"color": "#173177"
				}
			}
		};			
	}

	if (EType=='LE'&&stat=='R') {
		params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=legalexpertsS&keyID=" + keyID,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "来自"+sendcompAlia+"-"+"[法律保险][新消息]",
					"color": "#173177"
				},
				"keyword2": {
					"value": str,  //servName+"-"+depaportName+"-"+destportName,
					"color": "#173177"
				},
				"keyword3": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm:ss'),
					"color": "#173177"
				}
			}
		};
	}

	if (EType=='RC'&&stat=='E') {
		params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=recruitS&keyID=" + keyID,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "来自"+sendcompAlia+"-"+"[招聘][新消息]",
					"color": "#173177"
				},
				"keyword2": {
					"value": str, //servName+"-"+depaportName+"-"+destportName,
					"color": "#173177"
				},
				"keyword3": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm:ss'),
					"color": "#173177"
				}
			}
		};			
	}

	if (EType=='RC'&&stat=='R') {
		params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=recruitS&keyID=" + keyID,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "来自"+sendcompAlia+"-"+sendname+"[招聘][新消息]",
					"color": "#173177"
				},
				"keyword2": {
					"value": str,  //servName+"-"+depaportName+"-"+destportName,
					"color": "#173177"
				},
				"keyword3": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm:ss'),
					"color": "#173177"
				}
			}
		};
	}

	if (EType=='SP'&&stat=='E') {
		params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=SpotC&keyID=" + keyID,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "来自"+sendcompAlia+"-"+"[平台通知][新消息]",
					"color": "#173177"
				},
				"keyword2": {
					"value": str, //servName+"-"+depaportName+"-"+destportName,
					"color": "#173177"
				},
				"keyword3": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm:ss'),
					"color": "#173177"
				}
			}
		};			
	}

	if (EType=='SP'&&stat=='R') {
		params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=SpotC&keyID=" + keyID,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "来自"+sendcompAlia+"-"+"[平台通知][新消息]",
					"color": "#173177"
				},
				"keyword2": {
					"value": str,  //servName+"-"+depaportName+"-"+destportName,
					"color": "#173177"
				},
				"keyword3": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm:ss'),
					"color": "#173177"
				}
			}
		};			
	}

	if (EType=='YJ'&&stat=='E') {
		params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=AdvS&keyID=" + keyID,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "来自"+sendcompAlia+"-"+"[订舱][新消息]",
					"color": "#173177"
				},
				"keyword2": {
					"value": str, //servName+"-"+depaportName+"-"+destportName,
					"color": "#173177"
				},
				"keyword3": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm:ss'),
					"color": "#173177"
				}
			}
		};			
	}

	if (EType=='YJ'&&stat=='R') {
		params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=AdvS&keyID=" + keyID,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "来自"+sendcompAlia+"-"+"[订舱][新消息]",
					"color": "#173177"
				},
				"keyword2": {
					"value": str,  //servName+"-"+depaportName+"-"+destportName,
					"color": "#173177"
				},
				"keyword3": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm:ss'),
					"color": "#173177"
				}
			}
		};			
	}

	if (EType=='FW'&&stat=='E') {
		params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=ConS&keyID=" + keyID,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "来自"+sendcompAlia+"-"+"[地面服务][新消息]",
					"color": "#173177"
				},
				"keyword2": {
					"value": str, //servName+"-"+depaportName+"-"+destportName,
					"color": "#173177"
				},
				"keyword3": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm:ss'),
					"color": "#173177"
				}
			}
		};			
	}

	if (EType=='FW'&&stat=='R') {
		params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=ConS&keyID=" + keyID,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "来自"+sendcompAlia+"-"+"[地面服务][新消息]",
					"color": "#173177"
				},
				"keyword2": {
					"value": str,  //servName+"-"+depaportName+"-"+destportName,
					"color": "#173177"
				},
				"keyword3": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm:ss'),
					"color": "#173177"
				}
			}
		};			
	}

	if (EType=='VIP'&&stat=='E') {
		params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=VIPS&keyID=" + keyID,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "来自"+sendcompAlia+"-"+"[找会员][新消息]",
					"color": "#173177"
				},
				"keyword2": {
					"value": str, //servName+"-"+depaportName+"-"+destportName,
					"color": "#173177"
				},
				"keyword3": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm:ss'),
					"color": "#173177"
				}
			}
		};			
	}

	if (EType=='VIP'&&stat=='R') {
		params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=VIPS&keyID=" + keyID,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "来自"+sendcompAlia+"-"+"[找会员][新消息]",
					"color": "#173177"
				},
				"keyword2": {
					"value": str,  //servName+"-"+depaportName+"-"+destportName,
					"color": "#173177"
				},
				"keyword3": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm:ss'),
					"color": "#173177"
				}
			}
		};			
	}

	if (EType=='CUS'&&stat=='E') {
		params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=CUS&keyID=" + keyID,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "来自"+sendcompAlia+"-"+"[找客户][新消息]",
					"color": "#173177"
				},
				"keyword2": {
					"value": str, //servName+"-"+depaportName+"-"+destportName,
					"color": "#173177"
				},
				"keyword3": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm:ss'),
					"color": "#173177"
				}
			}
		};			
	}

	if (EType=='CUS'&&stat=='R') {
		params = {
			"touser": wxtoken,
			"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
			"url": "http://www.wumaobang.com/weixin/?page=CUS&keyID=" + keyID,
			"topcolor": "#FF0000",
			"data": {
				"keyword1": {
					"value": "来自"+sendcompAlia+"-"+"[找客户][新消息]",
					"color": "#173177"
				},
				"keyword2": {
					"value": str,  //servName+"-"+depaportName+"-"+destportName,
					"color": "#173177"
				},
				"keyword3": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm:ss'),
					"color": "#173177"
				}
			}
		};			
	}

	weixin.SendtoWeChat(params,function(err, resp, body) {
		if(!err && body) {
			resObj = JSON.parse(body);
			console.log(resObj);
		}
	})
};

module.exports = function (router) {
	//列表
	router.get('/', function(req, res) {
		var user,othercontent,serv,depa,depaLine,dest,destLine,FootMessage,FirstMessage,groupid,url,headlogo,showname,reshowname,
		headlogopath,compAlia, oldyearname,
		filename, arr, mime, base64Data, dataBuffer, groupname,  grouppartname, groupshowname, platuser;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, userInfo) {
			if (result) {
				user = userInfo.user;
				compAlia = userInfo.compAlia;
				showname = userInfo.compAlia+'-'+userInfo.posi;
				//oldyearname = userInfo.oldyear>0?userInfo.oldyear+'岁':'';
				reshowname = '应聘者 '+userInfo.sex+userInfo.oldyear;
				headlogo = userInfo.headlogostr;
				
				console.log('posi='+userInfo.posi); 
				
				if (headlogo != null && headlogo.length > 0) {
					arr = headlogo.split(',');
					mime = arr[0].match(/:(.*?);/)[1];
					filename = 'headlogo/' + user + '.' + MIMEType[mime];
					base64Data = arr[1];
					dataBuffer = new Buffer(base64Data, 'base64');
					fs.writeFile('public/' + filename, dataBuffer, function(err) {
						if (err) {
							console.log(1);
						} else {
							console.log(2);
						}
					});
					headlogopath=HTTPED+filename;
					console.log('headlogopath='+headlogopath);
				} else {
					headlogopath='';
				}

				console.log('otherID='+req.query.otherID);
				console.log('ID='+req.query.ID);
				console.log('EType='+req.query.EType);
				console.log('user='+userInfo.user);

				//headlogo = userInfo.headlogostr;
				//console.log('headlogo='+headlogo);
				chatModel.getchatinteracts(user, req.query.EType+'CHAT', function(err, interactresult) {
					console.log('result='+JSON.stringify(interactresult));
					FootMessage=interactresult.length>0? interactresult[0].FootMessage:'';
					FirstMessage=interactresult.length>0? interactresult[0].FirstMessage:'';
					if (req.query.EType=='JS') {
						marketModel.getmarketDetailByuser(req.query.otherID, req.query.ID, user, function(err,existsresult) {
							if (existsresult[0].marketchat==0&&req.query.ID==0) {
								grouppartname=existsresult[0].resCompAlia+'-'+compAlia; 
								//此处需要调用接口 生成groupid
								SendCreat(function (error, response, body){
									console.log('body='+body);
									groupid=JSON.parse(body).data.group_id;
									platuser=existsresult[0].platuser;
									if (response.statusCode==200) {
										marketModel.newmarketchat(req.query.otherID, user, groupid, grouppartname, function(err,newspresult){
											console.log('newspresult='+JSON.stringify(newspresult));
											if (newspresult.affectedRows>0) {
												
												if (platuser>0) {
													chatModel.newgroupuser(groupid,platuser,2); 
												}
												perscoreModel.existperscore(user,'REJS',function(err, perscoreresult) {
													if (perscoreresult[0].rcount<10) {
														perscoreModel.newperscore(user,'REJS',newspresult.insertId,'集市回帖');
													}
												});
												
												chatModel.newgroupuser(groupid,existsresult[0].resUser,1);
												chatModel.newgroupuser(groupid,user,1);
												//chatModel.newgroupuser(groupid,1549);  //1549 马的账号
												groupname = '[帮帮集市'+newspresult.insertId+']'+grouppartname;
												Sendgetlink(groupid, user, showname,headlogopath, function (linkerror, linkresponse, linkbody){
													console.log('linkresponse='+JSON.stringify(linkresponse));
													if (linkresponse.statusCode==200) {
														url=JSON.parse(linkbody).data.url;
														console.log('user='+user);
														console.log('url='+url);
														res.end('{"err":false,"errMsg":"","groupid":'+groupid+',"ID":'+newspresult.insertId+',"FootMessage":"'+FootMessage+
														'","groupname":"'+groupname+'","groupshowname":"'+groupname+'","url":"' + url + '"}');
													}
												});
											} else {
												res.end('{"err":true,"errMsg":""}');
											}
										});
									} 
									else {
										res.end('{"err":true,"errMsg":""}');
									}
								});	
							} else if (existsresult[0].curruser>0) {
								console.log('curruser='+existsresult[0].curruser);
								groupid=existsresult[0].groupid;
								groupname='[帮帮集市'+existsresult[0].marketchat+']'+existsresult[0].groupname;
								groupshowname=existsresult[0].groupshowname!=''?'[帮帮集市'+existsresult[0].marketchat+']'+existsresult[0].groupshowname:groupname;
								console.log('groupid='+groupid);
								console.log('user='+user);
								console.log('showname='+groupname);
								console.log('headlogopath='+headlogopath);
								Sendgetlink(groupid, user, showname, headlogopath, function (linkerror, linkresponse, linkbody){
									if (linkresponse.statusCode==200) {
										url=JSON.parse(linkbody).data.url;
										console.log('user='+user);
										console.log('url='+url);
										res.end('{"err":false,"errMsg":"","groupid":'+existsresult[0].groupid+',"ID":'+existsresult[0].marketchat+',"FootMessage":"' + FootMessage +
										'","groupname":"'+groupname+'","groupshowname":"'+groupshowname+'","url":"' + url + '","logo":"' + headlogo + '"}');
									} else {
										res.end('{"err":true,"errMsg":""}');
									}
								});								
							} else {
								res.end('{"err":true,"errMsg":""}');
							}
						});
					}
					else if (req.query.EType=='QJS') { //应邀时候要加创建link的代码
						marketModel.getmarketDetail(req.query.otherID, user, function(err,existsresult){
							console.log('otherID='+req.query.otherID);
							console.log('existsresult='+JSON.stringify(existsresult[0]));
							if (req.query.otherID>0) {
								groupid=existsresult[0].groupid;
								//groupname=existsresult[0].groupname;
								groupname=existsresult[0].groupname;
								groupshowname=existsresult[0].groupshowname!=''?'[帮帮集市'+existsresult[0].market+']'+existsresult[0].groupshowname:groupname;
								console.log('groupid='+groupid);
								console.log('user='+user);
								console.log('showname='+showname);
								console.log('headlogopath='+headlogopath);
								Sendgetlink(groupid, user, showname, headlogopath, function (linkerror, linkresponse, linkbody){
									if (linkresponse.statusCode==200) {
										url=JSON.parse(linkbody).data.url;
										console.log('user='+user);
										console.log('url='+url);
										
										chatModel.existsgroupuser(groupid,user,function(err,gresult){
											if (gresult.ucount>0) {
												console.log('gresult='+gresult.ucount);
											}else {
												chatModel.newgroupuser(groupid,user,1);
											}
										});
										
										res.end('{"err":false,"errMsg":"","groupid":'+existsresult[0].groupid+',"otherID":'+req.query.otherID+',"FootMessage":"'+FootMessage+
										'","groupname":"'+groupname+'","groupshowname":"'+groupshowname+'","url":"' + url + '","logo":"' + headlogo + '"}');
									} else {
										res.end('{"err":true,"errMsg":""}');
									}
								});
							} else {
								res.end('{"err":true,"errMsg":""}');
							}
						});
					}
					
					else if (req.query.EType=='SP') {
						spotgoodsModel.getspotgoodsDetailByuser(req.query.otherID, req.query.ID, user, function(err,existsresult){
							if (existsresult[0].spotgoodschat==0&&req.query.ID==0) {
								grouppartname=existsresult[0].resCompAlia+'-'+compAlia; 
								//此处需要调用接口 生成groupid
								SendCreat(function (error, response, body){
									console.log('body='+body);
									groupid=JSON.parse(body).data.group_id;
									platuser=existsresult[0].platuser;
									if (response.statusCode==200) {
										spotgoodsModel.newspotgoodschat(req.query.otherID, user, groupid, grouppartname, function(err,newspresult){
											console.log('newspresult='+JSON.stringify(newspresult));
											if (newspresult.affectedRows>0) {
												
												if (platuser>0) {
													chatModel.newgroupuser(groupid,platuser,2); 
												}
												chatModel.newgroupuser(groupid,existsresult[0].resUser,1);
												chatModel.newgroupuser(groupid,user,1);
												//chatModel.newgroupuser(groupid,1549);  //1549 马的账号
												groupname = '[平台通知'+newspresult.insertId+']'+grouppartname;
												Sendgetlink(groupid, user, showname,headlogopath, function (linkerror, linkresponse, linkbody){
													if (linkresponse.statusCode==200) {
														url=JSON.parse(linkbody).data.url;
														console.log('user='+user);
														console.log('url='+url);
														res.end('{"err":false,"errMsg":"","groupid":'+groupid+',"ID":'+newspresult.insertId+',"FootMessage":"'+FootMessage+
														'","groupname":"'+groupname+'","groupshowname":"'+groupname+'","url":"' + url + '"}');
													}
												});
											} else {
												res.end('{"err":true,"errMsg":""}');
											}
										});
									} 
									else {
										res.end('{"err":true,"errMsg":""}');
									}
								});								
							} else if (existsresult[0].curruser>0) {
								console.log('curruser='+existsresult[0].curruser);
								groupid=existsresult[0].groupid;
								groupname='[平台通知'+existsresult[0].spotgoodschat+']'+existsresult[0].groupname;
								groupshowname=existsresult[0].groupshowname!=''?'[平台通知'+existsresult[0].spotgoodschat+']'+existsresult[0].groupshowname:groupname;
								console.log('groupid='+groupid);
								console.log('user='+user);
								console.log('showname='+groupname);
								console.log('headlogopath='+headlogopath);
								Sendgetlink(groupid, user, showname, headlogopath, function (linkerror, linkresponse, linkbody){
									if (linkresponse.statusCode==200) {
										url=JSON.parse(linkbody).data.url;
										console.log('user='+user);
										console.log('url='+url);
										res.end('{"err":false,"errMsg":"","groupid":'+existsresult[0].groupid+',"ID":'+existsresult[0].spotgoodschat+',"FootMessage":"' + FootMessage +
										'","groupname":"'+groupname+'","groupshowname":"'+groupshowname+'","url":"' + url + '","logo":"' + headlogo + '"}');
									} else {
										res.end('{"err":true,"errMsg":""}');
									}
								});								
							} else {
								res.end('{"err":true,"errMsg":""}');
							}
						});
					} else if (req.query.EType=='CUS') {
						if (req.query.ID>0) {
							cususerchatModel.getcususerByuser(req.query.ID, user, function(err,existsresult){
								if (existsresult[0].curruser>0) {
									groupid=existsresult[0].groupid;
									//groupname=existsresult[0].groupname;
									groupname='[找客户'+existsresult[0].cususerchat+']'+existsresult[0].groupname;
									groupshowname=existsresult[0].groupshowname!=''?'[找客户'+existsresult[0].cususerchat+']'+existsresult[0].groupshowname:groupname;
									Sendgetlink(groupid, user, showname, headlogopath, function (linkerror, linkresponse, linkbody){
										if (linkresponse.statusCode==200) {
											url=JSON.parse(linkbody).data.url;
											console.log('user='+user);
											console.log('url='+url);
											res.end('{"err":false,"errMsg":"","groupid":'+existsresult[0].groupid+',"ID":'+req.query.ID+',"FootMessage":"'+FootMessage+
											'","groupname":"'+groupname+'","groupshowname":"'+groupshowname+'","url":"' + url + '","logo":"' + headlogo + '"}');
										} else {
											res.end('{"err":true,"errMsg":""}');
										}
									});
								} else {
									res.end('{"err":true,"errMsg":""}');
								}
							});
						} else {
							SendCreat(function (error, response, body){
								console.log('body='+body); 
								groupid=JSON.parse(body).data.group_id;
								//groupname= '[找客户]'+req.query.otherID+'-'+compAlia;
								grouppartname=compAlia;
								console.log('othercontent='+req.query.othercontent);
								serv=JSON.parse(req.query.othercontent).serv;
								depa=JSON.parse(req.query.othercontent).depa;
								depaLine=JSON.parse(req.query.othercontent).depaLine;
								dest=JSON.parse(req.query.othercontent).dest;
								destLine=JSON.parse(req.query.othercontent).destLine;
								if (response.statusCode==200) {
									cususerchatModel.newcususerchat(req.query.otherID,user,serv,depa,depaLine,dest,destLine,groupid,grouppartname, function(err,newspresult){
										console.log('newspresult='+JSON.stringify(newspresult));
										if (newspresult.affectedRows>0) {
											chatModel.newgroupuser(groupid,req.query.otherID,1);
											chatModel.newgroupuser(groupid,user,1);
											//chatModel.newgroupuser(groupid,1549);  //1549 马的账号
											groupname = '[找客户'+newspresult.insertId+']'+grouppartname;
											Sendgetlink(groupid, user, showname,headlogopath, function (linkerror, linkresponse, linkbody){
												if (linkresponse.statusCode==200) {
													url=JSON.parse(linkbody).data.url;
													console.log('user='+user);
													console.log('url='+url);
													res.end('{"err":false,"errMsg":"","groupid":'+groupid+',"ID":'+newspresult.insertId+',"FootMessage":"'+FootMessage+
													'","groupname":"'+groupname+'","groupshowname":"'+groupname+'","url":"' + url + '"}');
												}
											});
										} else {
											res.end('{"err":true,"errMsg":""}');
										}
									});
								} 
								else {
									res.end('{"err":true,"errMsg":""}');
								}
							});								
						}
					} else if (req.query.EType=='YJ') {
						advantageModel.getAdvantage(req.query.otherID, req.query.ID, user, function(err,existsresult){
							if (existsresult[0].advantagechat==0&&req.query.ID==0) {
								//groupname='[订舱专家]'+existsresult[0].advausercompAlia+'-'+compAlia; 
								grouppartname=existsresult[0].advausercompAlia+'-'+compAlia;
								// serv=existsresult[0].serv;
								// depa=existsresult[0].depaPort;
								// dest=existsresult[0].destPort;
								console.log('othercontent='+req.query.othercontent);
								serv=JSON.parse(req.query.othercontent).serv;
								depa=JSON.parse(req.query.othercontent).depa;
								dest=JSON.parse(req.query.othercontent).dest;
								platuser=existsresult[0].platuser;
								
								SendCreat(function (error, response, body){
									console.log('body='+body);
									groupid=JSON.parse(body).data.group_id;
									
									if (response.statusCode==200) {
										advantageModel.newadvantagechat(req.query.otherID, user, serv,depa,dest, groupid, grouppartname, function(err,newspresult){
											console.log('newspresult='+JSON.stringify(newspresult));
											if (newspresult.affectedRows>0) {
												if (platuser>0) {
													chatModel.newgroupuser(groupid,platuser,2); 
												}
												chatModel.newgroupuser(groupid,existsresult[0].advauser,1);
												chatModel.newgroupuser(groupid,user,1);
												groupname = '[订舱专家'+newspresult.insertId+']'+grouppartname;
												Sendgetlink(groupid, user, showname,headlogopath, function (linkerror, linkresponse, linkbody){
													if (linkresponse.statusCode==200) {
														url=JSON.parse(linkbody).data.url;
														console.log('user='+user);
														console.log('url='+url);
														res.end('{"err":false,"errMsg":"","groupid":'+groupid+',"ID":'+newspresult.insertId+',"FootMessage":"'+FootMessage+
														'","groupname":"'+groupname+'","groupshowname":"'+groupname+'","url":"' + url + '"}');
													}
												});
											} else {
												res.end('{"err":true,"errMsg":""}');
											}
										});
									} 
									else {
										res.end('{"err":true,"errMsg":""}');
									}
								});
							} else if (existsresult[0].curruser>0) {
								groupid=existsresult[0].groupid;
								//groupname=existsresult[0].groupname;
								groupname='[订舱专家'+existsresult[0].advantagechat+']'+existsresult[0].groupname;
								groupshowname=existsresult[0].groupshowname!=''?'[订舱专家'+existsresult[0].advantagechat+']'+existsresult[0].groupshowname:groupname;
								console.log('groupid='+groupid);
								console.log('user='+user);
								console.log('showname='+showname);
								console.log('headlogopath='+headlogopath);
								Sendgetlink(groupid, user, showname, headlogopath, function (linkerror, linkresponse, linkbody){
									if (linkresponse.statusCode==200) {
										url=JSON.parse(linkbody).data.url;
										console.log('user='+user);
										console.log('url='+url);
										res.end('{"err":false,"errMsg":"","groupid":'+existsresult[0].groupid+',"ID":'+existsresult[0].advantagechat+',"FootMessage":"'+FootMessage+
										'","groupname":"'+groupname+'","groupshowname":"'+groupshowname+'","url":"' + url + '","logo":"' + headlogo + '"}');
									} else {
										res.end('{"err":true,"errMsg":""}');
									}
								});								
							} else {
								res.end('{"err":true,"errMsg":""}');
							}
						});
					} else if (req.query.EType=='FW') {
						contModel.getCont(req.query.otherID, req.query.ID, user, function(err,existsresult){
							if (existsresult[0].contchat==0&&req.query.ID==0) {
								//groupname='[地面服务]'+existsresult[0].contusercompAlia+'-'+compAlia;
								grouppartname=existsresult[0].contusercompAlia+'-'+compAlia; 
								platuser=existsresult[0].platuser;
								//此处需要调用接口 生成groupid
								SendCreat(function (error, response, body){
									console.log('body='+body);
									groupid=JSON.parse(body).data.group_id;
									
									if (response.statusCode==200) {
										contModel.newcontchat(req.query.otherID, user, groupid, grouppartname, function(err,newspresult){
											console.log('newspresult='+JSON.stringify(newspresult));
											if (newspresult.affectedRows>0) {
												if (platuser>0) {
													chatModel.newgroupuser(groupid,platuser,2);
												}
												chatModel.newgroupuser(groupid,existsresult[0].contuser,1);
												chatModel.newgroupuser(groupid,user,1);
												groupname = '[地面服务'+newspresult.insertId+']'+grouppartname;
												Sendgetlink(groupid, user, showname,headlogopath, function (linkerror, linkresponse, linkbody){
													if (linkresponse.statusCode==200) {
														url=JSON.parse(linkbody).data.url;
														console.log('user='+user);
														console.log('url='+url);
														res.end('{"err":false,"errMsg":"","groupid":'+groupid+',"ID":'+newspresult.insertId+',"FootMessage":"'+FootMessage+
														'","groupname":"'+groupname+'","groupshowname":"'+groupname+'","url":"' + url + '"}');
													}
												});
											} else {
												res.end('{"err":true,"errMsg":""}');
											}
										});
									} 
									else {
										res.end('{"err":true,"errMsg":""}');
									}
								});								
							} else if (existsresult[0].curruser>0) {
								groupid=existsresult[0].groupid;
								//groupname=existsresult[0].groupname;
								groupname='[地面服务'+existsresult[0].contchat+']'+existsresult[0].groupname;
								groupshowname=existsresult[0].groupshowname!=''?'[地面服务'+existsresult[0].contchat+']'+existsresult[0].groupshowname:groupname;
								console.log('groupid='+groupid);
								console.log('user='+user);
								console.log('showname='+showname);
								console.log('headlogopath='+headlogopath);
								Sendgetlink(groupid, user, showname, headlogopath, function (linkerror, linkresponse, linkbody){
									if (linkresponse.statusCode==200) {
										url=JSON.parse(linkbody).data.url;
										console.log('user='+user);
										console.log('url='+url);
										res.end('{"err":false,"errMsg":"","groupid":'+existsresult[0].groupid+',"ID":'+existsresult[0].contchat+',"FootMessage":"'+FootMessage+
										'","groupname":"'+groupname+'","groupshowname":"'+groupshowname+'","url":"' + url + '","logo":"' + headlogo + '"}');
									} else {
										res.end('{"err":true,"errMsg":""}');
									}
								});
							} else {
								res.end('{"err":true,"errMsg":""}');
							}
						});
					}else if (req.query.EType=='VIP') {
						console.log('ID='+req.query.ID);
						console.log('otherID='+req.query.otherID);
						console.log('user1='+user);
						vipModel.getvipuserByuser(req.query.otherID, req.query.ID, user, function(err,existsresult){
							if (existsresult[0].userchat==0&&req.query.ID==0) {
								//groupname='[社交&云展会]'+existsresult[0].vipcompAlia+'-'+compAlia;
								grouppartname=existsresult[0].vipcompAlia+'-'+compAlia; 
								platuser=existsresult[0].platuser;
								//此处需要调用接口 生成groupid
								SendCreat(function (error, response, body){
									console.log('body='+body);
									groupid=JSON.parse(body).data.group_id;
									
									if (response.statusCode==200) {
										vipModel.newuserchat(req.query.otherID, user, groupid, grouppartname, function(err,newspresult){
											console.log('newspresult='+JSON.stringify(newspresult));
											if (newspresult.affectedRows>0) {
												if (platuser>0) {
													chatModel.newgroupuser(groupid,platuser,2); 
												}
												chatModel.newgroupuser(groupid,existsresult[0].vipuser,1);
												chatModel.newgroupuser(groupid,user,1);
												groupname = '[社交&云展会'+newspresult.insertId+']'+grouppartname;
												Sendgetlink(groupid, user, showname,headlogopath, function (linkerror, linkresponse, linkbody){
													if (linkresponse.statusCode==200) {
														url=JSON.parse(linkbody).data.url;
														console.log('user='+user);
														console.log('url='+url);
														res.end('{"err":false,"errMsg":"","groupid":'+groupid+',"ID":'+newspresult.insertId+',"FootMessage":"'+FootMessage+
														'","groupname":"'+groupname+'","groupshowname":"'+groupname+'","url":"' + url + '"}');
													}
												});
											} else {
												res.end('{"err":true,"errMsg":""}');
											}
										});
									} 
									else {
										res.end('{"err":true,"errMsg":""}');
									}
								});
							} else if (existsresult[0].curruser>0) {
								groupid=existsresult[0].groupid;
								//groupname=existsresult[0].groupname;
								groupname='[社交&云展会'+existsresult[0].userchat+']'+existsresult[0].groupname;
								groupshowname=existsresult[0].groupshowname!=''?'[社交&云展会'+existsresult[0].userchat+']'+existsresult[0].groupshowname:groupname;
								console.log('groupid='+groupid);
								console.log('user='+user);
								console.log('showname='+showname);
								console.log('headlogopath='+headlogopath);
								Sendgetlink(groupid, user, showname, headlogopath, function (linkerror, linkresponse, linkbody){
									if (linkresponse.statusCode==200) {
										url=JSON.parse(linkbody).data.url;
										console.log('user='+user);
										console.log('url='+url);
										res.end('{"err":false,"errMsg":"","groupid":'+existsresult[0].groupid+',"ID":'+existsresult[0].userchat+',"FootMessage":"'+FootMessage+
										'","groupname":"'+groupname+'","groupshowname":"'+groupshowname+'","url":"' + url + '","logo":"' + headlogo + '"}');
									} else {
										res.end('{"err":true,"errMsg":""}');
									}
								});
							} else {
								res.end('{"err":true,"errMsg":""}');
							}
						});
					}
					else if (req.query.EType=='LE') {
						console.log('ID='+req.query.ID);
						console.log('otherID='+req.query.otherID);
						legalexpertsModel.getlegalexpertsItemByuser(req.query.otherID, req.query.ID, user, function(err,existsresult){
							if (existsresult[0].legalexpertsitem==0&&req.query.ID==0) {
								//groupname='[法律咨询]'+existsresult[0].expercompAlia+'-'+compAlia;
								grouppartname=existsresult[0].expercompAlia+'-'+compAlia;
								platuser=existsresult[0].platuser;
								//此处需要调用接口 生成groupid
								SendCreat(function (error, response, body){
									console.log('body='+body);
									groupid=JSON.parse(body).data.group_id;
									
									if (response.statusCode==200) {
										legalexpertsModel.newlegalexpertsitem(req.query.otherID, user, groupid, grouppartname, function(err,newspresult){
											console.log('newspresult='+JSON.stringify(newspresult));
											if (newspresult.affectedRows>0) {
												if (platuser>0) {
													chatModel.newgroupuser(groupid,platuser,2);
												}
												chatModel.newgroupuser(groupid,existsresult[0].experuser,1);
												chatModel.newgroupuser(groupid,user,1);
												groupname = '[法律咨询'+newspresult.insertId+']'+grouppartname;
												Sendgetlink(groupid, user, showname,headlogopath, function (linkerror, linkresponse, linkbody){
													if (linkresponse.statusCode==200) {
														url=JSON.parse(linkbody).data.url;
														console.log('user='+user);
														console.log('url='+url);
														res.end('{"err":false,"errMsg":"","groupid":'+groupid+',"ID":'+newspresult.insertId+',"FootMessage":"'+FootMessage+
														'","groupname":"'+groupname+'","groupshowname":"'+groupname +'","url":"' + url + '"}');
													}
												});
											} else {
												res.end('{"err":true,"errMsg":""}');
											}
										});
									} 
									else {
										res.end('{"err":true,"errMsg":""}');
									}
								});
							} else if (existsresult[0].curruser>0) {
								groupid=existsresult[0].groupid;
								//groupname=existsresult[0].groupname;
								groupname='[法律咨询'+existsresult[0].legalexpertsitem+']'+existsresult[0].groupname;
								groupshowname=existsresult[0].groupshowname!=''?'[法律咨询'+existsresult[0].legalexpertsitem+']'+existsresult[0].groupshowname:groupname;
								console.log('groupid='+groupid);
								console.log('user='+user);
								console.log('showname='+showname);
								console.log('headlogopath='+headlogopath);
								Sendgetlink(groupid, user, showname, headlogopath, function (linkerror, linkresponse, linkbody){
									if (linkresponse.statusCode==200) {
										url=JSON.parse(linkbody).data.url;
										console.log('user='+user);
										console.log('url='+url);
										res.end('{"err":false,"errMsg":"","groupid":'+existsresult[0].groupid+',"ID":'+existsresult[0].legalexpertsitem+',"FootMessage":"'+FootMessage+
										'","groupname":"'+groupname+'","groupshowname":"'+groupshowname+'","url":"' + url + '","logo":"' + headlogo + '"}');
									} else {
										res.end('{"err":true,"errMsg":""}');
									}
								});
							} else {
								res.end('{"err":true,"errMsg":""}');
							}
						});
						
					}else if (req.query.EType=='RC') {
						console.log('ID='+req.query.ID);
						console.log('otherID='+req.query.otherID);
						recruitmentModel.getrecruitmentchatByuser(req.query.otherID, req.query.ID, user, function(err,existsresult){
							console.log('existsresult='+JSON.stringify(existsresult));
							if (existsresult[0].recruitmentchat==0&&req.query.ID==0) {
								//groupname='[招聘]'+existsresult[0].hostcompAlia+'-应聘者'+user;
								grouppartname=existsresult[0].hostcompAlia;
								//reshowname='应聘者'+user;
								platuser=existsresult[0].platuser;
								SendCreat(function (error, response, body){
									console.log('body='+body);
									groupid=JSON.parse(body).data.group_id;
									
									if (response.statusCode==200) {
										recruitmentModel.newrecruitmentchat(req.query.otherID, user, groupid, grouppartname,0, function(err,newspresult){
											console.log('newspresult='+JSON.stringify(newspresult));
											if (newspresult.affectedRows>0) {
												if (platuser>0) {
													chatModel.newgroupuser(groupid,platuser,2); 
												}
												chatModel.newgroupuser(groupid,existsresult[0].hostuser,1);
												chatModel.newgroupuser(groupid,user,0);  //招聘的名称规则不同，特殊编号

												console.log('groupid='+groupid);
												console.log('user='+user);
												console.log('reshowname='+reshowname);
												console.log('headlogopath='+headlogopath);
												groupname = '[招聘'+newspresult.insertId+']'+grouppartname;
												Sendgetlink(groupid, user, reshowname, headlogopath, function (linkerror, linkresponse, linkbody){
													if (linkresponse.statusCode==200) {
														url=JSON.parse(linkbody).data.url;
														res.end('{"err":false,"errMsg":"","groupid":'+groupid+',"ID":'+newspresult.insertId+',"FootMessage":"'+FootMessage+
														'","groupname":"'+groupname+'","groupshowname":"'+groupname+'","url":"' + url + '"}');
													}
												});
											} else {
												res.end('{"err":true,"errMsg":""}');
											}
										});
									} 
									else {
										res.end('{"err":true,"errMsg":""}');
									}
								});
							} else if (existsresult[0].curruser>0) {
								groupid=existsresult[0].groupid;
								//groupname=existsresult[0].groupname;
								groupname='[招聘'+existsresult[0].recruitmentchat+']'+existsresult[0].groupname;
								groupshowname=existsresult[0].groupshowname!=''?'[招聘'+existsresult[0].recruitmentchat+']'+existsresult[0].groupshowname:groupname;
								console.log('groupid='+groupid);
								console.log('groupname='+groupname);
								console.log('user='+user);
								console.log('reshowname='+reshowname);
								console.log('headlogopath='+headlogopath);
								reshowname=existsresult[0].recuser==user?reshowname:showname;
								Sendgetlink(groupid, user, reshowname, headlogopath, function (linkerror, linkresponse, linkbody){
									if (linkresponse.statusCode==200) {
										url=JSON.parse(linkbody).data.url;
										console.log('user='+user);
										console.log('url='+url);
										res.end('{"err":false,"errMsg":"","groupid":'+existsresult[0].groupid+',"ID":'+existsresult[0].recruitmentchat+',"FootMessage":"'+FootMessage+
										'","groupname":"'+groupname+'","groupshowname":"'+groupshowname+'","url":"' + url + '","logo":"' + headlogo + '"}');
									} else {
										res.end('{"err":true,"errMsg":""}');
									}
								});
							} else {
								res.end('{"err":true,"errMsg":""}');
							}
						});
					} else if (req.query.EType=='EXM') { //应邀时候要加创建link的代码
						exhibitionModel.getexhibitionitem(req.query.ID, user, function(err,existsresult){
							if (existsresult[0].curruser>0) {
								groupid=existsresult[0].groupid;
								//groupname=existsresult[0].groupname;
								groupname='[天天沙龙'+existsresult[0].exhibitionitem+']'+existsresult[0].groupname;
								groupshowname=existsresult[0].groupshowname!=''?'[天天沙龙'+existsresult[0].exhibitionitem+']'+existsresult[0].groupshowname:groupname;
								console.log('groupid='+groupid);
								console.log('user='+user);
								console.log('showname='+showname);
								console.log('headlogopath='+headlogopath);
								Sendgetlink(groupid, user, showname, headlogopath, function (linkerror, linkresponse, linkbody){
									if (linkresponse.statusCode==200) {
										url=JSON.parse(linkbody).data.url;
										console.log('user='+user);
										console.log('url='+url);
										res.end('{"err":false,"errMsg":"","groupid":'+existsresult[0].groupid+',"ID":'+req.query.ID+',"FootMessage":"'+FootMessage+
										'","groupname":"'+groupname+'","groupshowname":"'+groupshowname+'","url":"' + url + '","logo":"' + headlogo + '"}');
									} else {
										res.end('{"err":true,"errMsg":""}');
									}
								});
							} else {
								res.end('{"err":true,"errMsg":""}');
							}
						});
					} else if (req.query.EType=='RE') {
						simpreplModel.getSimpRepl(req.query.ID, user, function(err,existsresult){
							if (existsresult[0].curruser>0) {
								groupid=existsresult[0].groupid;
								groupname=existsresult[0].groupname;
								console.log('groupid='+groupid);
								console.log('user='+user);
								console.log('showname='+showname);
								console.log('headlogopath='+headlogopath);
								Sendgetlink(groupid, user, showname, headlogopath, function (linkerror, linkresponse, linkbody){
									if (linkresponse.statusCode==200) {
										url=JSON.parse(linkbody).data.url;
										console.log('user='+user);
										console.log('url='+url);
										res.end('{"err":false,"errMsg":"","groupid":'+existsresult[0].groupid+',"ID":'+req.query.ID+',"FootMessage":"'+FootMessage+
										'","groupname":"'+existsresult[0].groupname+'","groupshowname":"'+existsresult[0].groupshowname+'","url":"' + url + '","logo":"' + headlogo + '"}');
									} else {
										res.end('{"err":true,"errMsg":""}');
									}
								});
							} else {
								res.end('{"err":true,"errMsg":""}');
							}
						});
					} else if (req.query.EType=='ONE') {
						oneByoneModel.getoneByoneByuser(req.query.ID, user,  function(err,existsresult){
							console.log( 'existsresult='+JSON.stringify(existsresult[0]) );
							if (existsresult[0].curruser>0) {
								groupid=existsresult[0].groupid;
								//groupname=existsresult[0].groupname;
								groupname='[帮帮对接'+existsresult[0].oneByone+']'+existsresult[0].groupname;
								groupshowname=existsresult[0].groupshowname!=''?'[帮帮对接'+existsresult[0].oneByone+']'+existsresult[0].groupshowname:groupname;
								console.log('groupid='+groupid);
								console.log('user='+user);
								console.log('showname='+showname);
								console.log('headlogopath='+headlogopath);
								Sendgetlink(groupid, user, showname, headlogopath, function (linkerror, linkresponse, linkbody){
									if (linkresponse.statusCode==200) {
										url=JSON.parse(linkbody).data.url;
										console.log('user='+user);
										console.log('url='+url);
										res.end('{"err":false,"errMsg":"","groupid":'+existsresult[0].groupid+',"ID":'+req.query.ID+',"FootMessage":"'+FootMessage+
										'","groupname":"'+groupname+'","groupshowname":"'+groupshowname+'","url":"' + url + '","logo":"' + headlogo + '"}');
									} else {
										res.end('{"err":true,"errMsg":""}');
									}
								});
							} else {
								res.end('{"err":true,"errMsg":""}');
							}
						});							
					}
					else if (req.query.EType=='FOL') {
						followModel.getfollowdetail(req.query.ID, user,  function(err,existsresult){
							console.log( 'existsresult='+JSON.stringify(existsresult[0]) );
							if (existsresult[0].curruser>0) {
								groupid=existsresult[0].groupid;
								//groupname=existsresult[0].groupname;
								groupname=existsresult[0].groupname;
								groupshowname=existsresult[0].groupshowname!=''?existsresult[0].groupshowname:existsresult[0].followusername+'关注'+existsresult[0].followedusername;
								console.log('groupid='+groupid);
								console.log('user='+user);
								console.log('showname='+showname);
								console.log('headlogopath='+headlogopath);
								Sendgetlink(groupid, user, showname, headlogopath, function (linkerror, linkresponse, linkbody){
									if (linkresponse.statusCode==200) {
										url=JSON.parse(linkbody).data.url;
										console.log('user='+user);
										console.log('url='+url);
										res.end('{"err":false,"errMsg":"","groupid":'+existsresult[0].groupid+',"ID":'+req.query.ID+',"FootMessage":"'+FootMessage+
										'","groupname":"'+groupname+'","groupshowname":"'+groupshowname+'","url":"' + url + '","logo":"' + headlogo + '"}');
									} else {
										res.end('{"err":true,"errMsg":""}');
									}
								});
							} else {
								res.end('{"err":true,"errMsg":""}');
							}
						});	
					}
					else if (req.query.EType=='SEN') {
						enquModel.getSelfEnquByuser(req.query.otherID, req.query.ID, user,  function(err,existsresult){
							console.log( 'existsresult='+JSON.stringify(existsresult[0]) );
							if (existsresult[0].curruser>0) {
								groupid=existsresult[0].groupid;
								//groupname=existsresult[0].groupname;
								groupname=existsresult[0].groupname;
								groupshowname=existsresult[0].groupshowname!=''?existsresult[0].groupshowname:existsresult[0].groupname;
								console.log('groupid='+groupid);
								console.log('user='+user);
								console.log('showname='+showname);
								console.log('headlogopath='+headlogopath);
								Sendgetlink(groupid, user, showname, headlogopath, function (linkerror, linkresponse, linkbody){
									if (linkresponse.statusCode==200) {
										url=JSON.parse(linkbody).data.url;
										console.log('user='+user);
										console.log('url='+url);
										res.end('{"err":false,"errMsg":"","groupid":'+existsresult[0].groupid+',"ID":'+req.query.ID+',"FootMessage":"'+FootMessage+
										'","groupname":"'+groupname+'","groupshowname":"'+groupshowname+'","url":"' + url + '","logo":"' + headlogo + '"}');
									} else {
										res.end('{"err":true,"errMsg":""}');
									}
								});
							} else {
								res.end('{"err":true,"errMsg":""}');
							}
						});	
					}
					else {
						chatModel.getChats(req.query.senduser,req.query.EType,req.query.ID, function(err, result) {
							res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON.stringify(result) +',"FootMessage":"' + FootMessage+'"}');
							chatModel.ChatscanRead(userInfo.user, req.query.EType, req.query.ID);			    
						});
					}
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//窗口列表
	router.get('/ChatSDay/', function(req, res) {
		var user;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, userInfo) {
			user = userInfo.user;
			if (result) {
				chatModel.getChatSDayList(user, function(err, result) {
					res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');	    
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//窗口列表
	router.get('/ChatOne/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, userInfo) {
			if (result) {
				chatModel.getChatOneList(req.query.user, function(err, result) {
					res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');	    
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//窗口列表
	router.get('/ChatEN/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, userInfo) {
			if (result) {
				chatModel.getChatENQList(req.query.user, function(err, result) {
					res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');	    
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//窗口列表
	router.get('/ChatSQ/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, userInfo) {
			if (result) {
				chatModel.getChatSQList(req.query.user, function(err, result) {
					res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');	    
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//窗口列表
	router.get('/ChatAu/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, userInfo) {
			if (result) {
				chatModel.getChatAuList(req.query.user, function(err, result) {
					res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');	    
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//窗口列表
	router.get('/ChatSP/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, userInfo) {
			if (result) {
				chatModel.getChatSPList(req.query.user, function(err, result) {
					res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');	    
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//窗口列表
	router.get('/ChatExm/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, userInfo) {
			if (result) {
				chatModel.getChatExmList(req.query.user, function(err, result) {
					res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');	    
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//详情
	router.post('/', function(req, res) {
		var enquer,repler,ccto,mngr,enquerwxtoken,replerwxtoken,cctowxtoken,mngrwxtoken, Operuseremail, UserInfoScanF,enquercompName,replcompName,
		Id,oneByone, legalexpertsitem,exhibitionitem,spotgoodschat,advantagechat,contchat, userchat, cususerchat, simpenqu,simprepl, Type, EType, createtime, stat, enquerportName, enquerinduName, depaportName, destportName, servName,str,
		recruitment, recruitmentchat, sendname, sendcompAlia, user, spotgoods, advantage, cont, buser, serv, depaPort, destPort;
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, UserInfo) {
			user = UserInfo.user;
			if (result) {
				chatModel.newChat(req.body.senduser, req.body.EType, req.body.ID, req.body.Message, function(err, result) {
					res.end('{"err":false,"errMsg":"","chat":' + result.insertId + '}');
					Id = result.insertId;
					console.log('Id4='+Id);
					if (req.body.EType=='RE') {
						chatModel.getenquChat(Id, function(err, Chatresult) {			        	
							if(Chatresult.length > 0) {
								enquer = Chatresult[0].enquer;
								repler = Chatresult[0].repler;
								ccto = Chatresult[0].ccto;
								mngr = Chatresult[0].mngr;
								enquerwxtoken = Chatresult[0].enquerwxtoken;
								replerwxtoken = Chatresult[0].replerwxtoken;
								cctowxtoken = Chatresult[0].cctowxtoken;
								mngrwxtoken = Chatresult[0].mngrwxtoken;
								simpenqu = Chatresult[0].simpenqu;
								simprepl = Chatresult[0].simprepl;
								
								EType = Chatresult[0].EType;
								servName = Chatresult[0].servName;
								createtime = Chatresult[0].createtime;
								Operuseremail = Chatresult[0].Operuseremail;
								enquerportName = Chatresult[0].enquerportName;
								enquerinduName = Chatresult[0].enquerinduName;
								enquercompName = Chatresult[0].enquercompName;
								sendcompAlia = Chatresult[0].sendcompAlia;
								sendname = Chatresult[0].sendname;
								replcompName = Chatresult[0].replcompName;
								depaportName = Chatresult[0].depaportName;
								destportName = Chatresult[0].destportName;
								UserInfoScanF = Chatresult[0].UserInfoScanF;
								str = Chatresult[0].servName+'-'+Chatresult[0].depaportName+'-'+Chatresult[0].destportName;
								console.log('chat='+req.body.chat);
								console.log('call='+req.body.call);
								if (req.body.chat=='true') {
									if (enquer!=req.body.senduser) {
										SendtoWeChat(enquerwxtoken,EType,'E',simpenqu,simprepl,repler, createtime,str, sendcompAlia, sendname);
										chatModel.existsChatscan(enquer, req.body.EType, req.body.ID, function(err,existsresult){
											if (existsresult.length>0) {
												chatModel.newChatscanAdd(enquer, req.body.EType, req.body.ID);
											} else {
												chatModel.newChatscan(enquer, req.body.EType, req.body.ID);
											}
										});
									}
									if (repler!=req.body.senduser) {
										SendtoWeChat(replerwxtoken,EType,'R',simpenqu,simprepl,repler, createtime, str, sendcompAlia, sendname);
										chatModel.existsChatscan(repler, req.body.EType, req.body.ID, function(err,existsresult){
											if (existsresult.length>0) {
												chatModel.newChatscanAdd(repler, req.body.EType, req.body.ID);
											} else {
												chatModel.newChatscan(repler, req.body.EType, req.body.ID);
											}
										});				        			
									}			        		
									if (ccto!=req.body.senduser) {
										SendtoWeChat(cctowxtoken,EType,'E',simpenqu,simprepl,repler, createtime, str, sendcompAlia, sendname);
										chatModel.existsChatscan(ccto, req.body.EType, req.body.ID, function(err,existsresult){
											if (existsresult.length>0) {
												chatModel.newChatscanAdd(ccto, req.body.EType, req.body.ID);
											} else {
												chatModel.newChatscan(ccto, req.body.EType, req.body.ID);
											}
										});				        			
									}
									if (mngr!=req.body.senduser) {
										SendtoWeChat(mngrwxtoken,EType,'E',simpenqu,simprepl,repler, createtime, str, sendcompAlia, sendname);
										chatModel.existsChatscan(mngr, req.body.EType, req.body.ID, function(err,existsresult){
											if (existsresult.length>0) {
												chatModel.newChatscanAdd(mngr, req.body.EType, req.body.ID);
											} else {
												chatModel.newChatscan(mngr, req.body.EType, req.body.ID);
											}
										});					        			
									}
									chatModel.existsChatscan(0, req.body.EType, req.body.ID, function(err,existsresult){
										if (existsresult.length>0) {
											chatModel.newChatscanAdd(0, req.body.EType, req.body.ID);
										} else {
											chatModel.newChatscan(0, req.body.EType, req.body.ID);
										}
									});				        		
				        		}
				        		if (req.body.call=='true'&&Operuseremail!='') {
						            var mailOptions = {
						                from: '物贸帮帮平台 <wmbb@wumaobang.com>',
						                to: Operuseremail,
						                subject: '呼叫客服',
						                text: '询盘号：'+simpenqu+',' + '回盘号：'+simprepl+',' +'呼叫客服介入处理',
						                html: '询盘号：'+simpenqu+',' + '回盘号：'+simprepl+',' +'呼叫客服介入处理',						              	                
						            };  						
			  						transporter.sendMail(mailOptions);
				        		}			        		
				        	}
				        });			        	
			        }
					if (req.body.EType=='ONE') {
						chatModel.getoneChat(Id, function(err, Chatresult) {
							enquer = Chatresult[0].enquer;
							repler = Chatresult[0].repler;
							enquerwxtoken = Chatresult[0].enquerwxtoken;
							replerwxtoken = Chatresult[0].replerwxtoken;
							oneByone = Chatresult[0].oneByone;
							EType = Chatresult[0].EType;
							servName = Chatresult[0].servName;
							createtime = Chatresult[0].createtime;
							Operuseremail = Chatresult[0].Operuseremail;
							enquerportName = Chatresult[0].enquerportName;
							enquerinduName = Chatresult[0].enquerinduName;
							enquercompName = Chatresult[0].enquercompName;
							sendcompAlia = Chatresult[0].sendcompAlia;
							sendname = Chatresult[0].sendname;
							replcompName = Chatresult[0].replcompName;
							depaportName = Chatresult[0].depaportName;
							destportName = Chatresult[0].destportName;
							str = Chatresult[0].servName+'-'+Chatresult[0].depaportName+'-'+Chatresult[0].destportName;
							if (req.body.chat=='true') {
								oneByoneModel.chgupdateTime(oneByone,user);
								if (enquer!=req.body.senduser) {
									SendtoWeChat(enquerwxtoken,EType,'E',oneByone,0,0, createtime,str,sendcompAlia, sendname);
									chatModel.existsChatscan(enquer, req.body.EType, req.body.ID, function(err,existsresult){
										if (existsresult.length>0) {
											chatModel.newChatscanAdd(enquer, req.body.EType, req.body.ID);
										} else {
											chatModel.newChatscan(enquer, req.body.EType, req.body.ID);
										}
									});
								}
								if (repler!=req.body.senduser) {
									SendtoWeChat(replerwxtoken,EType,'R',oneByone,0,0, createtime, str, sendcompAlia, sendname);
									chatModel.existsChatscan(repler, req.body.EType, req.body.ID, function(err,existsresult){
										if (existsresult.length>0) {
											chatModel.newChatscanAdd(repler, req.body.EType, req.body.ID);
										} else {
											chatModel.newChatscan(repler, req.body.EType, req.body.ID);
										}
									});				        			
								}
								chatModel.existsChatscan(0, req.body.EType, req.body.ID, function(err,existsresult){
									if (existsresult.length>0) {
										chatModel.newChatscanAdd(0, req.body.EType, req.body.ID);
									} else {
										chatModel.newChatscan(0, req.body.EType, req.body.ID);
									}
								});	
							}
							if (req.body.call=='true'&&Operuseremail!='') {
								var mailOptions = {
									from: '物贸帮帮平台 <wmbb@wumaobang.com>',
									to: Operuseremail,
									subject: '呼叫客服',
									text: '编号：'+oneByone+',' +',' +'呼叫客服介入处理',
									html: '编号：'+oneByone+',' +',' +'呼叫客服介入处理',						              	                
								};  						
								transporter.sendMail(mailOptions);
							}
						});
					}

					if (req.body.EType=='EXM') {
						chatModel.getExmChat(Id, function(err, Chatresult) {
							enquer = Chatresult[0].enquer;
							repler = Chatresult[0].repler;
							enquerwxtoken = Chatresult[0].enquerwxtoken;
							replerwxtoken = Chatresult[0].replerwxtoken;
							exhibitionitem = Chatresult[0].exhibitionitem;							
							EType = Chatresult[0].EType;
							createtime = Chatresult[0].createtime;							
							replcompName = Chatresult[0].replcompName;
							sendcompAlia = Chatresult[0].sendcompAlia;
							sendname = Chatresult[0].sendname;
							str = Chatresult[0].Title;
							if (req.body.chat=='true') {
								//legalexpertsModel.chgupdateTime(exhibitionitem,user);
								if (enquer!=req.body.senduser) {
									SendtoWeChat(enquerwxtoken,EType,'E',exhibitionitem,0,0, createtime,str,sendcompAlia, sendname);
									chatModel.existsChatscan(enquer, req.body.EType, req.body.ID, function(err,existsresult){
										if (existsresult.length>0) {
											chatModel.newChatscanAdd(enquer, req.body.EType, req.body.ID);
										} else {
											chatModel.newChatscan(enquer, req.body.EType, req.body.ID);
										}
									});
								}
								if (repler!=req.body.senduser) {
									SendtoWeChat(replerwxtoken,EType,'R',exhibitionitem,0,0, createtime, str, sendcompAlia, sendname);
									chatModel.existsChatscan(repler, req.body.EType, req.body.ID, function(err,existsresult){
										if (existsresult.length>0) {
											chatModel.newChatscanAdd(repler, req.body.EType, req.body.ID);
										} else {
											chatModel.newChatscan(repler, req.body.EType, req.body.ID);
										}
									});
								}
								chatModel.existsChatscan(0, req.body.EType, req.body.ID, function(err,existsresult){
									if (existsresult.length>0) {
										chatModel.newChatscanAdd(0, req.body.EType, req.body.ID);
									} else {
										chatModel.newChatscan(0, req.body.EType, req.body.ID);
									}
								});	
							}
							if (req.body.call=='true'&&Operuseremail!='') {
								var mailOptions = {
									from: '物贸帮帮平台 <wmbb@wumaobang.com>',
									to: Operuseremail,
									subject: '呼叫客服',
									text: '编号：'+exhibitionitem+',' +',' +'呼叫客服介入处理',
									html: '编号：'+exhibitionitem+',' +',' +'呼叫客服介入处理',						              	                
								};  						
								transporter.sendMail(mailOptions);
							}
						});						
					}

					if (req.body.EType=='LE') {
						chatModel.getLEChat(Id, function(err, Chatresult) {
							enquer = Chatresult[0].enquer;
							repler = Chatresult[0].repler;
							enquerwxtoken = Chatresult[0].enquerwxtoken;
							replerwxtoken = Chatresult[0].replerwxtoken;
							legalexpertsitem = Chatresult[0].legalexpertsitem;
							EType = Chatresult[0].EType;
							createtime = Chatresult[0].createtime;
							replcompName = Chatresult[0].replcompName;
							sendcompAlia = Chatresult[0].sendcompAlia;
							sendname = Chatresult[0].sendname;
							str = Chatresult[0].range;
							if (req.body.chat=='true') {
								legalexpertsModel.chgupdateTime(legalexpertsitem,user);
								if (enquer!=req.body.senduser) {
									SendtoWeChat(enquerwxtoken,EType,'E',legalexpertsitem,0,0, createtime,str,sendcompAlia, sendname);
									chatModel.existsChatscan(enquer, req.body.EType, req.body.ID, function(err,existsresult){
										if (existsresult.length>0) {
											chatModel.newChatscanAdd(enquer, req.body.EType, req.body.ID);
										} else {
											chatModel.newChatscan(enquer, req.body.EType, req.body.ID);
										}
									});
								}
								if (repler!=req.body.senduser) {
									SendtoWeChat(replerwxtoken,EType,'R',legalexpertsitem,0,0, createtime, str, sendcompAlia, sendname);
									chatModel.existsChatscan(repler, req.body.EType, req.body.ID, function(err,existsresult){
										if (existsresult.length>0) {
											chatModel.newChatscanAdd(repler, req.body.EType, req.body.ID);
										} else {
											chatModel.newChatscan(repler, req.body.EType, req.body.ID);
										}
									});				        			
								}
								chatModel.existsChatscan(0, req.body.EType, req.body.ID, function(err,existsresult){
									if (existsresult.length>0) {
										chatModel.newChatscanAdd(0, req.body.EType, req.body.ID);
									} else {
										chatModel.newChatscan(0, req.body.EType, req.body.ID);
									}
								});	
							}
							if (req.body.call=='true'&&Operuseremail!='') {
								var mailOptions = {
									from: '物贸帮帮平台 <wmbb@wumaobang.com>',
									to: Operuseremail,
									subject: '呼叫客服',
									text: '编号：'+legalexpertsitem+',' +',' +'呼叫客服介入处理',
									html: '编号：'+legalexpertsitem+',' +',' +'呼叫客服介入处理',						              	                
								};  						
								transporter.sendMail(mailOptions);
							}
						});						
					}

					if (req.body.EType=='RC') {
						console.log('Id='+Id);
						console.log('user='+user);
						chatModel.getRCChat(Id, function(err, Chatresult) {
							enquer = Chatresult[0].enquer;
							repler = Chatresult[0].repler;
							enquerwxtoken = Chatresult[0].enquerwxtoken;
							replerwxtoken = Chatresult[0].replerwxtoken;
							recruitment = Chatresult[0].recruitment;
							recruitmentchat = Chatresult[0].recruitmentchat;							
							EType = Chatresult[0].EType;
							createtime = Chatresult[0].createtime;							
							replcompName = Chatresult[0].replcompName;
							sendcompAlia = Chatresult[0].sendcompAlia;
							sendname = Chatresult[0].sendname;
							str = Chatresult[0].hiringName;
							if (req.body.chat=='true') {
								recruitmentModel.chgupdateTime(recruitmentchat,user);
								if (enquer!=req.body.senduser) {
									SendtoWeChat(enquerwxtoken,EType,'E',recruitmentchat,0,0, createtime,str,sendcompAlia,sendname);
									chatModel.existsChatscan(enquer, req.body.EType, req.body.ID, function(err,existsresult){
										if (existsresult.length>0) {
											chatModel.newChatscanAdd(enquer, req.body.EType, req.body.ID);
										} else {
											chatModel.newChatscan(enquer, req.body.EType, req.body.ID);
										}
									});
								}
								if (repler!=req.body.senduser) {
									SendtoWeChat(replerwxtoken,EType,'R',recruitmentchat,0,0, createtime, str, sendcompAlia,sendname);
									chatModel.existsChatscan(repler, req.body.EType, req.body.ID, function(err,existsresult){
										if (existsresult.length>0) {
											chatModel.newChatscanAdd(repler, req.body.EType, req.body.ID);
										} else {
											chatModel.newChatscan(repler, req.body.EType, req.body.ID);
										}
									});				        			
								}
								chatModel.existsChatscan(0, req.body.EType, req.body.ID, function(err,existsresult){
									if (existsresult.length>0) {
										chatModel.newChatscanAdd(0, req.body.EType, req.body.ID);
									} else {
										chatModel.newChatscan(0, req.body.EType, req.body.ID);
									}
								});	
							}
							if (req.body.call=='true'&&Operuseremail!='') {
								var mailOptions = {
									from: '物贸帮帮平台 <wmbb@wumaobang.com>',
									to: Operuseremail,
									subject: '呼叫客服',
									text: '编号：'+recruitment+',' +',' +'呼叫客服介入处理',
									html: '编号：'+recruitment+',' +',' +'呼叫客服介入处理',
								};
								transporter.sendMail(mailOptions);
							}
						});
					}

					if (req.body.EType=='SP') {
						console.log('Id='+Id);
						console.log('user='+user);
						chatModel.getSpotChat(Id, function(err, Chatresult) {
							console.log('Chatresult='+JSON.stringify(Chatresult));
							enquer = Chatresult[0].enquer;
							repler = Chatresult[0].repler;
							enquerwxtoken = Chatresult[0].enquerwxtoken;
							replerwxtoken = Chatresult[0].replerwxtoken;
							spotgoods = Chatresult[0].spotgoods; 
							spotgoodschat = Chatresult[0].spotgoodschat;
							EType = Chatresult[0].EType;
							createtime = Chatresult[0].createtime;							
							replcompName = Chatresult[0].replcompName;
							sendcompAlia = Chatresult[0].sendcompAlia;
							sendname = Chatresult[0].sendname;
							str = Chatresult[0].theme;
							if (req.body.chat=='true') {
								console.log('spotgoodschat='+spotgoodschat);
								spotgoodsModel.chgupdateTime(spotgoodschat,user);
								if (enquer!=req.body.senduser) {
									SendtoWeChat(enquerwxtoken,EType,'E',spotgoodschat,0,0, createtime,str,sendcompAlia,sendname);
									chatModel.existsChatscan(enquer, req.body.EType, req.body.ID, function(err,existsresult){
										if (existsresult.length>0) {
											chatModel.newChatscanAdd(enquer, req.body.EType, req.body.ID);
										} else {
											chatModel.newChatscan(enquer, req.body.EType, req.body.ID);
										}
									});
								}
								if (repler!=req.body.senduser) {
									SendtoWeChat(replerwxtoken,EType,'R',spotgoodschat,0,0, createtime, str, sendcompAlia,sendname);
									chatModel.existsChatscan(repler, req.body.EType, req.body.ID, function(err,existsresult){
										if (existsresult.length>0) {
											chatModel.newChatscanAdd(repler, req.body.EType, req.body.ID);
										} else {
											chatModel.newChatscan(repler, req.body.EType, req.body.ID);
										}
									});				        			
								}
								chatModel.existsChatscan(0, req.body.EType, req.body.ID, function(err,existsresult){
									if (existsresult.length>0) {
										chatModel.newChatscanAdd(0, req.body.EType, req.body.ID);
									} else {
										chatModel.newChatscan(0, req.body.EType, req.body.ID);
									}
								});	
							}
							if (req.body.call=='true'&&Operuseremail!='') {
								var mailOptions = {
									from: '物贸帮帮平台 <wmbb@wumaobang.com>',
									to: Operuseremail,
									subject: '呼叫客服',
									text: '编号：'+spotgoods+',' +',' +'呼叫客服介入处理',
									html: '编号：'+spotgoods+',' +',' +'呼叫客服介入处理',						              	                
								};  						
								transporter.sendMail(mailOptions);
							}
						});						
					}

					if (req.body.EType=='YJ') {   //enquer   repler  可能要互换
						chatModel.getAdChat(Id, function(err, Chatresult) {
							enquer = Chatresult[0].enquer;
							repler = Chatresult[0].repler;
							enquerwxtoken = Chatresult[0].enquerwxtoken;
							replerwxtoken = Chatresult[0].replerwxtoken;
							advantage = Chatresult[0].advantage; 
							advantagechat = Chatresult[0].advantagechat;							
							EType = Chatresult[0].EType;
							createtime = Chatresult[0].createtime;							
							replcompName = Chatresult[0].replcompName;
							sendcompAlia = Chatresult[0].sendcompAlia;
							sendname = Chatresult[0].sendname;
							serv = Chatresult[0].serv;
							depaPort = Chatresult[0].depaPort; 
							destPort = Chatresult[0].destPort;
							str = Chatresult[0].servName+'-'+Chatresult[0].depaName +'-'+ Chatresult[0].destName;
							if (req.body.chat=='true') {
								advantageModel.chgupdateTime(advantagechat,user);

								if (enquer!=req.body.senduser) {
									SendtoWeChat(enquerwxtoken,EType,'E',advantagechat,0,0, createtime,str,sendcompAlia,sendname);
									chatModel.existsChatscan(enquer, req.body.EType, req.body.ID, function(err,existsresult){
										if (existsresult.length>0) {
											chatModel.newChatscanAdd(enquer, req.body.EType, req.body.ID);
										} else {
											chatModel.newChatscan(enquer, req.body.EType, req.body.ID);
										}
									});
								}
								if (repler!=req.body.senduser) {
									SendtoWeChat(replerwxtoken,EType,'R',advantagechat,0,0, createtime, str, sendcompAlia,sendname);
									chatModel.existsChatscan(repler, req.body.EType, req.body.ID, function(err,existsresult){
										if (existsresult.length>0) {
											chatModel.newChatscanAdd(repler, req.body.EType, req.body.ID);
										} else {
											chatModel.newChatscan(repler, req.body.EType, req.body.ID);
										}
									});				        			
								}
								chatModel.existsChatscan(0, req.body.EType, req.body.ID, function(err,existsresult){
									if (existsresult.length>0) {
										chatModel.newChatscanAdd(0, req.body.EType, req.body.ID);
									} else {
										chatModel.newChatscan(0, req.body.EType, req.body.ID);
									}
								});	
							}
							if (req.body.call=='true'&&Operuseremail!='') {
								var mailOptions = {
									from: '物贸帮帮平台 <wmbb@wumaobang.com>',
									to: Operuseremail,
									subject: '呼叫客服',
									text: '编号：'+advantage+',' +',' +'呼叫客服介入处理',
									html: '编号：'+advantage+',' +',' +'呼叫客服介入处理',						              	                
								};  						
								transporter.sendMail(mailOptions);
							}
						});						
					}

					if (req.body.EType=='FW') {
						console.log('Id5='+Id);
						chatModel.getConChat(Id, function(err, Chatresult) {
							enquer = Chatresult[0].enquer;
							repler = Chatresult[0].repler;
							enquerwxtoken = Chatresult[0].enquerwxtoken;
							replerwxtoken = Chatresult[0].replerwxtoken;
							cont = Chatresult[0].cont;
							contchat = Chatresult[0].contchat;							
							EType = Chatresult[0].EType;
							createtime = Chatresult[0].createtime;							
							replcompName = Chatresult[0].replcompName;
							sendcompAlia = Chatresult[0].sendcompAlia;
							sendname = Chatresult[0].sendname;
							str = Chatresult[0].servName+'-'+Chatresult[0].servOptiName +'-'+ Chatresult[0].portName;
							if (req.body.chat=='true') {
								contModel.chgupdateTime(contchat,user);
								if (enquer!=req.body.senduser) {
									SendtoWeChat(enquerwxtoken,EType,'E',contchat,0,0, createtime,str,sendcompAlia,sendname);
									chatModel.existsChatscan(enquer, req.body.EType, req.body.ID, function(err,existsresult){
										if (existsresult.length>0) {
											chatModel.newChatscanAdd(enquer, req.body.EType, req.body.ID);
										} else {
											chatModel.newChatscan(enquer, req.body.EType, req.body.ID);
										}
									});
								}
								if (repler!=req.body.senduser) {
									SendtoWeChat(replerwxtoken,EType,'R',contchat,0,0, createtime, str, sendcompAlia,sendname);
									chatModel.existsChatscan(repler, req.body.EType, req.body.ID, function(err,existsresult){
										if (existsresult.length>0) {
											chatModel.newChatscanAdd(repler, req.body.EType, req.body.ID);
										} else {
											chatModel.newChatscan(repler, req.body.EType, req.body.ID);
										}
									});				        			
								}
								chatModel.existsChatscan(0, req.body.EType, req.body.ID, function(err,existsresult){
									if (existsresult.length>0) {
										chatModel.newChatscanAdd(0, req.body.EType, req.body.ID);
									} else {
										chatModel.newChatscan(0, req.body.EType, req.body.ID);
									}
								});
							}
							if (req.body.call=='true'&&Operuseremail!='') {
								var mailOptions = {
									from: '物贸帮帮平台 <wmbb@wumaobang.com>',
									to: Operuseremail,
									subject: '呼叫客服',
									text: '编号：'+cont+',' +',' +'呼叫客服介入处理',
									html: '编号：'+cont+',' +',' +'呼叫客服介入处理',						              	                
								};  						
								transporter.sendMail(mailOptions);
							}
						});						
					}

					if (req.body.EType=='VIP') {
						chatModel.getVipChat(Id, function(err, Chatresult) {
							enquer = Chatresult[0].enquer;
							repler = Chatresult[0].repler;
							enquerwxtoken = Chatresult[0].enquerwxtoken;
							replerwxtoken = Chatresult[0].replerwxtoken;
							buser = Chatresult[0].user; 
							userchat = Chatresult[0].userchat;							
							EType = Chatresult[0].EType;
							createtime = Chatresult[0].createtime;
							replcompName = Chatresult[0].replcompName;
							sendcompAlia = Chatresult[0].sendcompAlia;
							sendname = Chatresult[0].sendname;
							str = Chatresult[0].induName +'-'+ Chatresult[0].portName;
							if (req.body.chat=='true') {
								vipModel.chgupdateTime(userchat,user);
								if (enquer!=req.body.senduser) {
									SendtoWeChat(enquerwxtoken,EType,'E',userchat,0,0, createtime,str,sendcompAlia,sendname);
									chatModel.existsChatscan(enquer, req.body.EType, req.body.ID, function(err,existsresult){
										if (existsresult.length>0) {
											chatModel.newChatscanAdd(enquer, req.body.EType, req.body.ID);
										} else {
											chatModel.newChatscan(enquer, req.body.EType, req.body.ID);
										}
									});
								}
								if (repler!=req.body.senduser) {
									SendtoWeChat(replerwxtoken,EType,'R',userchat,0,0, createtime, str, sendcompAlia,sendname);
									chatModel.existsChatscan(repler, req.body.EType, req.body.ID, function(err,existsresult){
										if (existsresult.length>0) {
											chatModel.newChatscanAdd(repler, req.body.EType, req.body.ID);
										} else {
											chatModel.newChatscan(repler, req.body.EType, req.body.ID);
										}
									});				        			
								}
								chatModel.existsChatscan(0, req.body.EType, req.body.ID, function(err,existsresult){
									if (existsresult.length>0) {
										chatModel.newChatscanAdd(0, req.body.EType, req.body.ID);
									} else {
										chatModel.newChatscan(0, req.body.EType, req.body.ID);
									}
								});
							}
							if (req.body.call=='true'&&Operuseremail!='') {
								var mailOptions = {
									from: '物贸帮帮平台 <wmbb@wumaobang.com>',
									to: Operuseremail,
									subject: '呼叫客服',
									text: '编号：'+cont+',' +',' +'呼叫客服介入处理',
									html: '编号：'+cont+',' +',' +'呼叫客服介入处理',						              	                
								};  						
								transporter.sendMail(mailOptions);
							}
						});						
					}

					if (req.body.EType=='CUS') {
						chatModel.getCusChat(Id, function(err, Chatresult) {
							enquer = Chatresult[0].enquer;
							repler = Chatresult[0].repler;
							enquerwxtoken = Chatresult[0].enquerwxtoken;
							replerwxtoken = Chatresult[0].replerwxtoken;
							buser = Chatresult[0].user; 
							cususerchat = Chatresult[0].cususerchat;							
							EType = Chatresult[0].EType;
							createtime = Chatresult[0].createtime;
							replcompName = Chatresult[0].replcompName;
							sendcompAlia = Chatresult[0].sendcompAlia;
							sendname = Chatresult[0].sendname;
							str = Chatresult[0].servName+'-'+Chatresult[0].depaName +'-'+ Chatresult[0].destName;
							if (req.body.chat=='true') {
								cususerchatModel.chgupdateTime(cususerchat,user);
								if (enquer!=req.body.senduser) {
									SendtoWeChat(enquerwxtoken,EType,'E',cususerchat,0,0, createtime,str,sendcompAlia,sendname);
									chatModel.existsChatscan(enquer, req.body.EType, req.body.ID, function(err,existsresult){
										if (existsresult.length>0) {
											chatModel.newChatscanAdd(enquer, req.body.EType, req.body.ID);
										} else {
											chatModel.newChatscan(enquer, req.body.EType, req.body.ID);
										}
									});
								}
								if (repler!=req.body.senduser) {
									SendtoWeChat(replerwxtoken,EType,'R',cususerchat,0,0, createtime, str, sendcompAlia,sendname);
									chatModel.existsChatscan(repler, req.body.EType, req.body.ID, function(err,existsresult){
										if (existsresult.length>0) {
											chatModel.newChatscanAdd(repler, req.body.EType, req.body.ID);
										} else {
											chatModel.newChatscan(repler, req.body.EType, req.body.ID);
										}
									});
								}
								chatModel.existsChatscan(0, req.body.EType, req.body.ID, function(err,existsresult){
									if (existsresult.length>0) {
										chatModel.newChatscanAdd(0, req.body.EType, req.body.ID);
									} else {
										chatModel.newChatscan(0, req.body.EType, req.body.ID);
									}
								});	
							}
							if (req.body.call=='true'&&Operuseremail!='') {
								var mailOptions = {
									from: '物贸帮帮平台 <wmbb@wumaobang.com>',
									to: Operuseremail,
									subject: '呼叫客服',
									text: '编号：'+advantage+',' +',' +'呼叫客服介入处理',
									html: '编号：'+advantage+',' +',' +'呼叫客服介入处理',
								};  						
								transporter.sendMail(mailOptions);
							}
						});						
					}

				});
		    }
	    	else {
	        	res.end('{"err":true,"errMsg":"登录失效。"}');
	    	}
	    });
  	});

	router.put('/GroupUserbyComp/', function(req, res) {
		var user,DataList,a,b;
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, userInfo) {
			if (result) {
				console.log(req.body.DataList);
				user=userInfo.user;
				DataList=JSON.parse(req.body.DataList);
				try {
					for (var i = 0; i < DataList.length; i++) {
						if (DataList[i].IsUser==1) {
							chatModel.existsgroupuser(req.body.groupid,DataList[i].user, function(result, existsresult){
								console.log('existsresult='+JSON.stringify(existsresult));
								if (existsresult[0].ucount==0) {
									chatModel.newgroupuser(req.body.groupid,existsresult[0].user,3);  //其它是3
								}
							});
						} else if (DataList[i].IsUser==0&&user!=DataList[i].user) {
							chatModel.existsgroupuser(req.body.groupid,DataList[i].user, function(result, existsresult){
								console.log('existsresult='+JSON.stringify(existsresult));
								if (existsresult[0].ucount>0) {
									chatModel.delgroupuser(req.body.groupid,existsresult[0].user);
								}
							});
						}
					}
					res.end('{"err":false,"errMsg":""}');
				} catch (error) {
					res.end('{"err":true,"errMsg":"操作异常。"}');
				}
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.get('/GroupUser/',function(req, res) {
		var user,selfadmi,showgroupname;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, userInfo) {
			user = userInfo.user;
			chatModel.getgroupuserBysendTol(req.query.groupid, user, function(err, UserListTal) {
				selfadmi=UserListTal[0].selfadmi;
				showgroupname=UserListTal[0].groupname;
				console.log('selfadmi='+selfadmi);
				chatModel.getgroupuserBysend(req.query.groupid, user, function(err, UserListresult){
					//selfadmi = UserListresult.map(item => item.selfadmi).reduce((sum, selfadmi) => sum + selfadmi, 0);
					res.end('{"err":false,"errMsg":"","rowCount":' + UserListresult.length 
					+ ',"selfadmi":'+ selfadmi+ ',"showgroupname":"'+ showgroupname+
						'","rows":' + JSON.stringify(UserListresult) + '}');
				});
			});
		});
	});

	//读取该公司成员，selfadmi=2 SearchRemar为空，则返回空集合
	router.get('/GroupUserbyComp/', function(req, res) {
		var user,selfadmi;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, userInfo) {
			if (result) {
				user = userInfo.user;
				chatModel.getgroupuserBysendTol(req.query.groupid, user, function(err, UserListTal) {
					selfadmi=UserListTal[0].selfadmi;
					chatModel.groupuserbycomp(req.query.groupid, req.query.comp, req.query.SearchRemark, selfadmi, function(err, result) {
						res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"selfadmi":' + selfadmi+ ',"rows":' + JSON.stringify(result) + '}');	    
					});
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.put('/EditGroupName/', function(req, res) {
		var user;
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, userInfo) {
			user=userInfo.user;
			if (result) {
				chatModel.editgroupnamebyuser(req.body.groupid, user, req.body.groupname,  function(err, editInfo){
					if(!err) {
						res.end('{"err":false,"errMsg":""}');
					} else {
						res.end('{"err":true,"errMsg":"修改备注失败"}');
					}					
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

};