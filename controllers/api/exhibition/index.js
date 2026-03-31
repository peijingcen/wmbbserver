'use strict';

var userModel = require('../../../models/wmbbusers.js');
var exhibitionModel = require('../../../models/exhibition.js');
var chatModel = require('../../../models/chat.js');
var perscoreModel = require('../../../models/perscore.js');
var weixin = require('../../../models/weixin.js');
var request = require('request');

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

var SendtoWeChat = function (wxtoken, exhibition, exhibitionitem, stat, type, exdate, sendcompAlia, accompAlia, callback) {
	console.log('stat='+stat);
	console.log('type='+type);
	
	var resObj;
	var params = {};
	if (stat==0&&type=='S') {
		params = {
			"touser": wxtoken,
			"template_id": "nc3KD4ZDBgqO9OwrHhuhQP9C7tY0BJMn0myKKsPW22Q",
			"url": "http://www.wumaobang.com/weixin/?page=exhibitionM&keyID="+exhibition,
			"topcolor":"#FF0000",
			"data":{
				"thing14": {
					"value":sendcompAlia,
					"color":"#173177"
				},
				"thing3": {
					"value":"您发送一个[天天沙龙]",
					"color":"#173177"
				},
				"time2": {
					"value":moment(exdate).format('YYYY-MM-DD'),
					"color":"#173177"
				},
				"phone_number11": {
					"value": "13505741577",
					"color": "#173177"
				}
			}
		};
	}
	
	if (stat==0&&type=='A') {
		params = {
			"touser": wxtoken,
			"template_id": "nc3KD4ZDBgqO9OwrHhuhQP9C7tY0BJMn0myKKsPW22Q",
			"url": "http://www.wumaobang.com/weixin/?page=exhibitionM&keyID="+exhibition,
			"topcolor":"#FF0000",
			"data":{
				"thing14": {
					"value":sendcompAlia,
					"color":"#173177"
				},
				"thing3": {
					"value":"平台向您发送一个[天天沙龙]",
					"color":"#173177"
				},
				"time2": {
					"value":moment(exdate).format('YYYY-MM-DD'),
					"color":"#173177"
				},
				"phone_number11": {
					"value": "13505741577",
					"color": "#173177"
				}
			}
		};
	}	
	
	if (stat==10&&type=='S') {
		params = {
			"touser": wxtoken,
			"template_id": "nc3KD4ZDBgqO9OwrHhuhQP9C7tY0BJMn0myKKsPW22Q",
			"url": "http://www.wumaobang.com/weixin/?page=exhibitionM&keyID="+exhibition,
			"topcolor":"#FF0000",
			"data":{
				"thing14": {
					"value":accompAlia,
					"color":"#173177"
				},
				"thing3": {
					"value":"您的[天天沙龙"+exhibition+"]被应约",
					"color":"#173177"
				},
				"time2": {
					"value":moment(exdate).format('YYYY-MM-DD'),
					"color":"#173177"
				},
				"phone_number11": {
					"value": "13505741577",
					"color": "#173177"
				}
			}
		};
	}
	
	if (stat==10&&type=='A') {
		params = {
			"touser": wxtoken,
			"template_id": "nc3KD4ZDBgqO9OwrHhuhQP9C7tY0BJMn0myKKsPW22Q",
			"url": "http://www.wumaobang.com/weixin/?page=exhibitionM&keyID="+exhibition,
			"topcolor":"#FF0000",
			"data":{
				"thing14": {
					"value":sendcompAlia,
					"color":"#173177"
				},
				"thing3": {
					"value":"您应约一个[天天沙龙"+exhibition+"]",
					"color":"#173177"
				},
				"time2": {
					"value":moment(exdate).format('YYYY-MM-DD'),
					"color":"#173177"
				},
				"phone_number11": {
					"value": "13505741577",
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
		var user,ExmVIPType,WmbbplatUser,WmbbQRCodestr;
		if (req.query.userName!='') {
			userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result,UserInfo) {
				user = UserInfo.user;
				WmbbplatUser = UserInfo.WmbbplatUser>0?UserInfo.WmbbplatUser:16; // 没定义也默认16
				if (result) {
					exhibitionModel.getexhibitions(req.query.rowCount, req.query.pageIndex, user, req.query.Type, function(err, datalistresult) {
						if (!err) {
							exhibitionModel.GetExmVIPTypeWMBB(WmbbplatUser, function(err, ExmVIPTyperesult){
								if (ExmVIPTyperesult.length>0) {
									ExmVIPType = ExmVIPTyperesult[0].ExmVIPType;
									WmbbQRCodestr = ExmVIPTyperesult[0].QRCodestr;
								} else {
									ExmVIPType=0;
									WmbbQRCodestr='';
								}
								res.end('{"err":false,"errMsg":"","rowCount":' + datalistresult.length 
								+ ',"ExmVIPType":'+ExmVIPType + ',"WmbbplatUser":'+WmbbplatUser + ',"WmbbQRCodestr":"'+WmbbQRCodestr 
								+ '","rows":' + JSON.stringify(datalistresult) + '}');
							});
						}
						else {
							res.end('{"err":true,"errMsg":"获取失败"}');
						}
					});
				}
				else {
					res.end('{"err":true,"errMsg":"登录失效。"}');
				}
			});
		} else {
			WmbbplatUser=16; //无账号登录 默认值
			exhibitionModel.getexhibitionsNulluser(req.query.rowCount, req.query.pageIndex, function(err, datalistresult) {
				if (!err) {
					exhibitionModel.GetExmVIPTypeWMBB(WmbbplatUser, function(err, ExmVIPTyperesult){
						if (ExmVIPTyperesult.length>0) {
							ExmVIPType = ExmVIPTyperesult[0].ExmVIPType;
							WmbbQRCodestr = ExmVIPTyperesult[0].QRCodestr;
						} else {
							ExmVIPType=0;
							WmbbQRCodestr='';
						}
						res.end('{"err":false,"errMsg":"","rowCount":' + datalistresult.length 
						+ ',"ExmVIPType":'+ExmVIPType + ',"WmbbplatUser":'+WmbbplatUser + ',"WmbbQRCodestr":"'+WmbbQRCodestr 
						+ '","rows":' + JSON.stringify(datalistresult) + '}');
					});
				}
				else {
					res.end('{"err":true,"errMsg":"获取失败"}');
				}
			});			
		}
	});	
  
	router.post('/', function (req, res) {
		var user,Id,exdate,IsExm,sendcomp,exhibitionitem,msg,sendcompAlia;
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, UserInfo) {
			user=UserInfo.user;
			if (result) {	      
				exhibitionModel.newexhibition(req.body.Title, req.body.senduser, req.body.addr, req.body.tel, req.body.exdate, req.body.extime, req.body.pernum, req.body.content, function(err, result) {
					Id =result.insertId;
					
					perscoreModel.existperscore(req.body.senduser,'EMX',function(err, perscoreresult) {
						if (perscoreresult[0].rcount<1) {
							perscoreModel.newperscore(req.body.senduser, 'EMX', Id, '发起沙龙');
						}
					});
					
					exhibitionModel.getexhibition(Id, user, function(err, exhibitionresult) {
						console.log('exhibitionresult='+JSON.stringify(exhibitionresult));
						if(exhibitionresult.length > 0) {
							exdate = exhibitionresult[0].exdate;
							exhibitionitem= exhibitionresult[0].exhibitionitem;
							IsExm = exhibitionresult[0].IsExm;
							sendcomp = exhibitionresult[0].sendcomp;
							sendcompAlia = exhibitionresult[0].sendcompAlia;
							msg='[天天沙龙]平台向您发送一个天天沙龙有效期'+exdate+',有需要请预约http://www.wumaobang.com/weixin/?page=exhibitionM&keyID='+Id;	
							if (IsExm==0) {
								exhibitionModel.editExmNum(sendcomp);
							}
								
							weixin.getBindUsersByExmOpenid(function(err, userresult) {
								if (userresult.length>0) {
									userresult.forEach(function (u) {  
										console.log('u='+u.wxtoken);
				//						  if (u.wxtoken=='otCoBt2d70j7nu_ry3Zs7Q-Doroo'||u.wxtoken=='otCoBt4azTGwIvuHISdIGDUtWj0Y'||u.wxtoken=='otCoBt2aY9A_Bq_ZNQTF-DsVxe_M') {
				//						     SendtoWeChat(u.wxtoken,'F',Id, 0,resCompAlia, rescompName, reqCompAlia, reqcompName, creatTime, VIPTypeName, str);
				//						  }  
										SendtoWeChat(u.wxtoken,Id, exhibitionitem, 0, 'A', exdate,sendcompAlia,'');
										// if (u.wshowname!='') {
										// 	weixin.SendWeixinByOne(u.wshowname,msg);
										// }
									});												
								}
							});							
						}
						res.end('{"err":false,"errMsg":"","exhibition":' + result.insertId + '}');
					});
				});	        	
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});  

	router.get('/Detail/:exhibition/', function (req, res) {
		console.log('exhibition='+req.params.exhibition);
		var user;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, UserInfo) {
			console.log('UserInfo='+JSON.stringify(UserInfo));
			user = UserInfo.user;
			if (result) {      	
				exhibitionModel.getexhibition(req.params.exhibition, user, function(err, result) {
					if (result.length) {
						res.end('{"err":false,"errMsg":"","exhibition":' + JSON.stringify(result[0]) + '}');
					}
					else {
						res.end('{"err":true,"errMsg":"不存在。"}');
					}
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	}); 

	router.get('/Share/:KeyFields/', function (req, res) {
		var user;
		if (req.query.userName!='') {
			userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, UserInfo) {
				user = UserInfo.user;
				if (result) {
					exhibitionModel.getexhibitionByKeyFields(req.params.KeyFields, user, function(err, result) {
						if (result.length) {
							res.end('{"err":false,"errMsg":"","exhibition":' + JSON.stringify(result[0]) + '}');
						}
						else {
							console.log(3);
							res.end('{"err":true,"errMsg":"沙龙不存在。"}');
						}
					});	
				} else {
					console.log(1);
					res.end('{"err":true,"errMsg":"登录失效。"}');
				}
			});
		} else {
			exhibitionModel.getexhibitionByKeyFields(req.params.KeyFields, 0, function(err, result) {
				if (result.length) {
					res.end('{"err":false,"errMsg":"","exhibition":' + JSON.stringify(result[0]) + '}');
				}
				else {
					console.log(2);
					res.end('{"err":true,"errMsg":"沙龙不存在。"}');
				}
			});			
		}
	});

	router.get('/Items/', function (req, res) {
		var user;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result,UserInfo) {
			user=UserInfo.user;
			if (result) {
				exhibitionModel.getexhibitionitems(req.query.exhibition, user, function(err, itemresult) {
					res.end('{"err":false,"errMsg":"","rows":' + JSON.stringify(itemresult) + '}');
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.get('/Buys/', function (req, res) {
		var user;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result,UserInfo) {
			user=UserInfo.user;
			if (result) {
				exhibitionModel.getbuyexhibitionitems(user, function(err, itemresult) {
					res.end('{"err":false,"errMsg":"","rows":' + JSON.stringify(itemresult) + '}');
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.get('/Item/:exhibitionitem/', function (req, res) {
		var user;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result,UserInfo) {
			user = UserInfo.user;
			if (result) {      	
				exhibitionModel.getexhibitionitem(req.params.exhibitionitem, user, function(err, itemresult) {
					console.log(1111)
					res.end('{"err":false,"errMsg":"","exhibitionitem":' + JSON.stringify(itemresult[0]) + '}');
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.put('/:exhibition/', function (req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.query.wxtoken, function(result) {
			if (result) {
				exhibitionModel.editstat(req.params.exhibition, req.body.stat, function(err, result) {
					res.end('{"err":false,"errMsg":"","exhibition":' + result.insertId + '}');
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	}); 

	router.put('/Buy/:exhibition/', function (req, res) {
		var user,exdate,compAlia,sendwxtoken,acwxtoken,sendwshowname,acwshowname,FirstMessage,Id,exhibitionitem,
		accompName,groupid,groupname,smsg,amsg,sendcompAlia,accompAlia,VIPType;
	    userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result,UserInfo) {
			user = UserInfo.user;
			compAlia = UserInfo.compAlia;
			VIPType = UserInfo.VIPType;
		    if (result) {
				if (VIPType>=1&&VIPType<=6) {
					exhibitionModel.getexhibition(req.params.exhibition, user, function(err, result) {
						if (result[0].exhibitionitem==0) {
							SendCreat(function (error, response, body){
								groupid=JSON.parse(body).data.group_id;
								groupname=result[0].sendcompAlia+'-'+compAlia;
								if (response.statusCode==200) {
									exhibitionModel.newexhibitionitem(req.params.exhibition, req.body.user, groupid, groupname, function(err, itemresult) {
										Id = itemresult.insertId;
										exhibitionModel.getexhibition(req.params.exhibition, user, function(err, exhibitionresult) {
											if(exhibitionresult.length > 0) {
												exhibitionitem= exhibitionresult[0].exhibitionitem;
												exdate = moment(exhibitionresult[0].exdate).format('YYYY-MM-DD');
												sendwxtoken = exhibitionresult[0].sendwxtoken;
												acwxtoken = exhibitionresult[0].acwxtoken;
												accompName = exhibitionresult[0].accompName;
												sendwshowname = exhibitionresult[0].sendwshowname;
												acwshowname = exhibitionresult[0].acwshowname;
												sendcompAlia = exhibitionresult[0].sendcompAlia;
												accompAlia = exhibitionresult[0].accompAlia;
												FirstMessage = exhibitionresult[0].FirstMessage;
												smsg = '[天天沙龙]您的天天沙龙被应约,应约公司'+accompName+',有效期'+exdate+',点击查看详情http://www.wumaobang.com/weixin/?page=exhibitionM&keyID='+Id;
												amsg = '[天天沙龙]您应约一个天天沙龙,有效期'+exdate+',点击查看详情http://www.wumaobang.com/weixin/?page=exhibitionM&keyID='+Id;
												//chatModel.newChat(0, 'EXM', Id, FirstMessage);  //插入初始语句
												if (exhibitionresult[0].platuser>0) {
													chatModel.newgroupuser(groupid,exhibitionresult[0].platuser,2);
												}
												chatModel.newgroupuser(groupid,exhibitionresult[0].senduser,1);
												chatModel.newgroupuser(groupid,exhibitionresult[0].user,1);
												SendtoWeChat(sendwxtoken,req.params.exhibition, exhibitionitem, 10, 'S', exdate, sendcompAlia, accompAlia);
												SendtoWeChat(acwxtoken,req.params.exhibition, exhibitionitem, 10, 'A', exdate, sendcompAlia, accompAlia);
												if (sendwshowname!='') {
													weixin.SendWeixinByOne(sendwshowname,smsg);
												}
												if (acwshowname!='') {
													weixin.SendWeixinByOne(acwshowname,amsg);
												}
											}
										});
										res.end('{"err":false,"errMsg":"","exhibitionitem":' + Id + ',"groupid":'+groupid +'}');
									});
								} else {
									res.end('{"err":true,"errMsg":"应邀失败"}');
								}
							});
						} else {
							res.end('{"err":true,"errMsg":"已经预约或终止"}');
						}
					});					
				} else {
					res.end('{"err":true,"errMsg":"认证会员才可应邀,请联系帮帮客服为您完成认证"}');
				}
		    }
		    else {
		        res.end('{"err":true,"errMsg":"登录失效。"}');
			}
	    });
	});

	router.put('/Term/:exhibition/', function (req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if (result) {
				exhibitionModel.editstat(req.params.exhibition, req.body.stat, function(err, result) {
					res.end('{"err":false,"errMsg":"","exhibition":' + result.insertId + '}');
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.put('/Signin/:exhibitionitem/', function (req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if (result) {
				exhibitionModel.editexhibitionitemsignin(req.params.exhibitionitem, function(err, result) {
					res.end('{"err":false,"errMsg":"","exhibitionitem":' + result.insertId + '}');
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

}

