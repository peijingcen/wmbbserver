'use strict';

var fs = require('fs');
var path = require('path');
var userModel = require('../../../models/user.js');
var wmbbuserModel = require('../../../models/wmbbusers.js');
var cabDispModel = require('../../../models/cabDisp.js');
var cabDepoModel = require('../../../models/cabDepo.js');
var perscoreModel = require('../../../models/perscore.js');
var accesstokenModel = require('../../../models/accesstoken.js');
var request = require('request');
var moment = require('moment');

var wxApp = {
	AppID: 'wx073bc48322db1362',
	AppSecret: 'fa5f7d82c32a2b3e147968077da27434'
};
var state = 'Fh24fS2a3';

var SendtoWeChat = function(accesstoken, type, openid, Id, currName, depo, stat,
	resCompAlia, rescompName, resmobi, resChkFin, reqCompAlia, reqcompName, reqmobi, reqChkFin, creatTime, showname, servName, str, callback) {
	console.log('stat=' + stat);
	console.log('type=' + type);
	console.log('showname=' + showname);

	var params = {};
	if(stat == 0 && type == 'F' && showname == 1) { //
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=cabDisp&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": "商家" + "*(购买后显示)" + "发布带舱位保函的现舱报价(保函号" + Id + ")，如需要请点击进入购买。",
					"color": "#173177"
				},
				"keyword1": {
					"value": Id,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": "*(购买后显示)",
					"color": "#173177"
				},
				"keyword4": {
					"value": currName + depo + str,
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 0 && type == 'F' && showname == 0) { //
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=cabDisp&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": "商家" + rescompName + "发布带舱位保函的现舱报价(保函号" + Id + ")，如需要请点击进入购买。",
					"color": "#173177"
				},
				"keyword1": {
					"value": Id,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": currName + depo + str,
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 0 && type == 'S') {
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=cabDisp&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": rescompName + "已成功发布了一个带舱位保函的订单报价(保函号" + Id + ")。",
					"color": "#173177"
				},
				"keyword1": {
					"value": Id,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": currName + depo + str,
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 60 && type == 'F') {
		params = {
			"touser": openid,
			"template_id": "0TCW8fqtVk_7E-v0XTaYRkWGnJib4bwu7aXpTVCDMmk",
			"url": "http://www.wumaobang.com/weixin/?page=cabDisp&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": rescompName + "撤销带舱位保函的订单（保函号" + Id + "）",
					"color": "#173177"
				},
				"keyword1": {
					"value": Id,
					"color": "#173177"
				},
				"keyword2": {
					"value": currName + depo,
					"color": "#173177"
				},
				"remark": {
					"value": "点击详情查看详情",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 60 && type == 'S') {
		params = {
			"touser": openid,
			"template_id": "0TCW8fqtVk_7E-v0XTaYRkWGnJib4bwu7aXpTVCDMmk",
			"url": "http://www.wumaobang.com/weixin/?page=cabDisp&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": rescompName + "撤销带舱位保函的订单（保函号" + Id + "）",
					"color": "#173177"
				},
				"keyword1": {
					"value": Id,
					"color": "#173177"
				},
				"keyword2": {
					"value": currName + depo,
					"color": "#173177"
				},
				"remark": {
					"value": "点击详情查看详情",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 40 && type == 'F') { //、两边都能取消1
		params = {
			"touser": openid,
			"template_id": "9habgM6ZHLrsGKXpjJrE8WWDP8x1A7yTRdh3W-SBygI",
			"url": "http://www.wumaobang.com/weixin/?page=cabDisp&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": "带舱位保函的订单（保函号" + Id + "）已被取消",
					"color": "#173177"
				},
				"keyword1": {
					"value": Id,
					"color": "#173177"
				},
				"keyword2": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword3": {
					"value": "",
					"color": "#173177"
				},
				"keyword4": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword5": {
					"value": servName,
					"color": "#173177"
				},
				"remark": {
					"value": "点击详情查看详情",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 40 && type == 'S') {
		params = {
			"touser": openid,
			"template_id": "9habgM6ZHLrsGKXpjJrE8WWDP8x1A7yTRdh3W-SBygI",
			"url": "http://www.wumaobang.com/weixin/?page=cabDisp&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": "带舱位保函的订单（保函号" + Id + "）已被取消",
					"color": "#173177"
				},
				"keyword1": {
					"value": Id,
					"color": "#173177"
				},
				"keyword2": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword3": {
					"value": "",
					"color": "#173177"
				},
				"keyword4": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword5": {
					"value": servName,
					"color": "#173177"
				},
				"remark": {
					"value": "点击详情查看详情",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 10 && type == 'F') {
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=cabDisp&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": reqcompName + "已成功购买了一个带舱位保函的订单(保函号" + Id + ")",
					"color": "#173177"
				},
				"keyword1": {
					"value": Id,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": currName + depo,
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 10 && type == 'S') {
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=cabDisp&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": reqcompName + "购买您的带舱位保函的订单(保函号" + Id + ")",
					"color": "#173177"
				},
				"keyword1": {
					"value": Id,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": currName + depo,
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 30 && type == 'S' && reqChkFin == 1) {
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=cabDisp&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": reqcompName + "对舱位保函(保函号" + Id + ")履约已确认",
					"color": "#173177"
				},
				"keyword1": {
					"value": Id,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": currName + depo,
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 30 && type == 'F' && reqChkFin == 1) {
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=cabDisp&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": reqcompName + "对舱位保函(保函号" + Id + ")履约已确认",
					"color": "#173177"
				},
				"keyword1": {
					"value": Id,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": currName + depo,
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 30 && type == 'S' && resChkFin == 1) {
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=cabDisp&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": rescompName + "对舱位保函(保函号" + Id + ")履约已确认",
					"color": "#173177"
				},
				"keyword1": {
					"value": Id,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": currName + depo,
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 30 && type == 'F' && resChkFin == 1) {
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=cabDisp&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": rescompName + "对舱位保函(保函号" + Id + ")履约已确认",
					"color": "#173177"
				},
				"keyword1": {
					"value": Id,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": currName + depo,
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 30 && type == 'S' && reqChkFin == 2) {
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=cabDisp&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": reqcompName + "对舱位保函(保函号" + Id + ")履约提出异议",
					"color": "#173177"
				},
				"keyword1": {
					"value": Id,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": currName + depo,
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 30 && type == 'F' && reqChkFin == 2) {
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=cabDisp&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": reqcompName + "对舱位保函(保函号" + Id + ")履约提出异议",
					"color": "#173177"
				},
				"keyword1": {
					"value": Id,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": currName + depo,
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 30 && type == 'F' && resChkFin == 2) {
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=cabDisp&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": rescompName + "对舱位保函(保函号" + Id + ")履约提出异议",
					"color": "#173177"
				},
				"keyword1": {
					"value": Id,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": currName + depo,
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
	}

	if(stat == 30 && type == 'S' && resChkFin == 2) {
		params = {
			"touser": openid,
			"template_id": "cE2wvgCcuBjM5mFlvd-KrLAAjDNClnfjh5yM-FbjgWo",
			"url": "http://www.wumaobang.com/weixin/?page=cabDisp&keyID=" + Id,
			"topcolor": "#FF0000",
			"data": {
				"first": {
					"value": rescompName + "对舱位保函(保函号" + Id + ")履约提出异议",
					"color": "#173177"
				},
				"keyword1": {
					"value": Id,
					"color": "#173177"
				},
				"keyword2": {
					"value": moment(creatTime).format('YYYY-MM-DD HH:mm'),
					"color": "#173177"
				},
				"keyword3": {
					"value": rescompName,
					"color": "#173177"
				},
				"keyword4": {
					"value": currName + depo,
					"color": "#173177"
				},
				"remark": {
					"value": "",
					"color": "#173177"
				}
			}
		};
	}

	console.log('params=' + JSON.stringify(params));
	var content = JSON.stringify(params);
	var options = {
		header: 'Content-Type:application/x-www-form-urlencoded',
		method: 'post',
		url: 'https://api.weixin.qq.com/cgi-bin/message/template/send?access_token=' + accesstoken,
		body: JSON.stringify(params)
	};

	request(options, function(err, resp, body) {
		callback(err, resp, body)
	})
};

module.exports = function(router) {
	//列表
	router.get('/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, msg) {
			if(result) {
				cabDispModel.getCabDispCount(msg.user, req.query.serv, req.query.depaPort, req.query.destPort, req.query.carr, req.query.cabSt,
					req.query.resAcco, req.query.listType,
					function(err, resultCount) {
						if(!err) {
							cabDispModel.getCabDisps(req.query.rowCount, req.query.pageIndex, msg.user, req.query.serv, req.query.depaPort,
								req.query.destPort, req.query.carr, req.query.cabSt, req.query.resAcco, req.query.listType,
								function(err, result) {
									res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0].totalRows +
										',"rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
								});
						} else {
							res.end('{"err":true,"errMsg":"操作异常。"}');
						}
					});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//详情
	router.get('/:cabDisp/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if(result) {
				cabDispModel.getCabDisp(req.params.cabDisp, function(err, result) {
					if(result.length > 0) {
						res.end('{\"err\":false,\"errMsg\":\"\",\"cabDisp\":' + JSON.stringify(result[0]) + '}');
					} else {
						res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
					}
				});
			} else {
				res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
			}
		});
	});

	//新建
	router.post('/', function(req, res) {
		var score, balance, resObj, accesstoken, user, Type, resCompAlia, reqCompAlia, rescompName, reqcompName,
			Openid, Id, currName, allDepo, depo, stat, expiTime, busTime, creatTime, Touser, showname, servName, platUser, str;
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
			if(result) {
				platUser = 0; // msg.platUser;
				cabDepoModel.getcabResidual(req.body.userName, null, function(err, resResi) {
					var tmp = '';
					allDepo = (req.body.GP20Fee ? parseFloat(req.body.GP20Fee) : 0) + (req.body.GP40Fee ? parseFloat(req.body.GP40Fee) : 0) +
						(req.body.NOR40Fee ? parseFloat(req.body.NOR40Fee) : 0) + (req.body.HQ40Fee ? parseFloat(req.body.HQ40Fee) : 0) +
						(req.body.HQ45Fee ? parseFloat(req.body.HQ45Fee) : 0) + (req.body.RF20Fee ? parseFloat(req.body.RF20Fee) : 0) +
						(req.body.RF40Fee ? parseFloat(req.body.RF40Fee) : 0) + (req.body.FR20Fee ? parseFloat(req.body.FR20Fee) : 0) +
						(req.body.FR40Fee ? parseFloat(req.body.FR40Fee) : 0) + (req.body.depo ? parseFloat(req.body.depo) : 0);
					depo = (req.body.GP20Cos ? parseFloat(req.body.GP20Cos) : 0) + (req.body.GP40Cos ? parseFloat(req.body.GP40Cos) : 0) +
						(req.body.NOR40Cos ? parseFloat(req.body.NOR40Cos) : 0) + (req.body.HQ40Cos ? parseFloat(req.body.HQ40Cos) : 0) +
						(req.body.HQ45Cos ? parseFloat(req.body.HQ45Cos) : 0) + (req.body.RF20Cos ? parseFloat(req.body.RF20Cos) : 0) +
						(req.body.RF40Cos ? parseFloat(req.body.RF40Cos) : 0) + (req.body.FR20Cos ? parseFloat(req.body.FR20Cos) : 0) +
						(req.body.FR40Cos ? parseFloat(req.body.FR40Cos) : 0) + (req.body.depoCos ? parseFloat(req.body.depoCos) : 0);
					expiTime = req.body.expiTime;
					creatTime = req.body.creatTime;
					showname = req.body.showname;

					if(req.body.curr == 1) {
						allDepo <= resResi[0].residual ? tmp = 1 : tmp = 0;
						balance = resResi[0].residual - allDepo;
						resCompAlia = resResi[0].compAlia;
						rescompName = resResi[0].compName;
					} else {
						allDepo <= resResi[0].resiUsd ? tmp = 1 : tmp = 0;
						balance = resResi[0].resiUsd - allDepo;
						receCompAlia = resResi[0].compAlia;
						rececompName = resResi[0].compName;
					}

					if(req.body.currCos == 1) {
						currName = '¥';
					} else {
						currName = '$';
					}
					console.log('tmp=' + tmp);
					console.log('resCompAlia=' + resCompAlia);
					console.log('rescompName=' + rescompName);
					if(tmp) {
						cabDispModel.newCabDisp(msg.user, req.body.serv, req.body.carr, req.body.depaPort, req.body.destPort, req.body.curr, req.body.currCos,
							req.body.resPref, req.body.reqPref, req.body.closTime, req.body.sailTime, req.body.expiTime, req.body.lastShutTime,
							req.body.clas, req.body.unno, req.body.leng, req.body.widt, req.body.high,
							req.body.GP20, req.body.GP20Fee, req.body.GP20Cos, req.body.GP40, req.body.GP40Fee, req.body.GP40Cos,
							req.body.NOR40, req.body.NOR40Fee, req.body.NOR40Cos, req.body.HQ40, req.body.HQ40Fee, req.body.HQ40Cos,
							req.body.HQ45, req.body.HQ45Fee, req.body.HQ45Cos, req.body.RF20, req.body.RF20Fee, req.body.RF20Cos,
							req.body.RF40, req.body.RF40Fee, req.body.RF40Cos, req.body.FR20, req.body.FR20Fee, req.body.FR20Cos,
							req.body.FR40, req.body.FR40Fee, req.body.FR40Cos, req.body.depo, req.body.depoCos, req.body.bulk, req.body.wate, req.body.itemName,
							allDepo, req.body.trans, req.body.voyage, req.body.showname, req.body.label,
							req.body.delayhours, req.body.sendTo, platUser,
							function(err, result) {
								if(result.affectedRows) {
									Id = result.insertId;
									Touser = req.body.sendTo; //此处需要修改
									console.log('Touser=' + Touser);
									cabDispModel.addDepoRes(msg.user, msg.comp, result.insertId, 0, 6, req.body.curr, 0 - allDepo, balance, '舱位展示定金');
									//res.end('{\"err\":false,\"errMsg\":\"\",\"cabDisp\":' + result.insertId + '}');

									perscoreModel.getperscorebyType('CW', function(err, resultscore) {
										if(resultscore.length) {
											score = resultscore[0].score;
											perscoreModel.newperscore(msg.user, 'CW', result.insertId, '舱位展示', function(err, newresult) {
												if(!err) {
													res.end('{"err":false,"errMsg":"","cabDisp":' + result.insertId + ',"score":' + score + '}');
												} else {
													res.end('{"err":false,"errMsg":"","cabDisp":' + result.insertId + ',"score":0}');
												}
											});
										} else {
											res.end('{"err":false,"errMsg":"","cabDisp":' + result.insertId + ',"score":0}');
										}
									});

									cabDispModel.getCabDisp(Id, function(err, CabDispresult) {
										if(CabDispresult.length > 0) {
											str = ' [' + CabDispresult[0].depaPortName + '-' + CabDispresult[0].destPortName + '(' + CabDispresult[0].carrName + ')]';

											console.log('str=' + str);

											wmbbuserModel.getwxTokenByuser(msg.user, function(err, resultpayUser) {
												console.log('resultpayUser=' + JSON.stringify(resultpayUser));
												if(resultpayUser.length > 0) {
													if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
														accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
															if(!err) {
																accesstoken = resultaccesstoken[0].access_token;
																//console.log('accesstoken='+accesstoken);
																Openid = resultpayUser[0].wxtoken;
																console.log('Openid=' + Openid);
																//accesstoken, type, openid,Id,currName,depo,stat,CompAlia,compName,creatTime,
																SendtoWeChat(accesstoken, 'S', Openid, Id, currName, depo, 0,
																	resCompAlia, rescompName, '', 0, reqCompAlia, reqcompName, '', 0, creatTime, showname, servName, str,
																	function(err, resp, body) {
																		if(!err && body) {
																			resObj = JSON.parse(body);
																			console.log(resObj);
																		}
																	})
															}
														});
													}
												}
											});

											if(Touser > 0) {
												wmbbuserModel.getwxTokenByuser(Touser, function(err, resultreceUser) {
													console.log('resultreceUser=' + JSON.stringify(resultreceUser));
													if(resultreceUser.length > 0) {
														if(resultreceUser[0].wxtoken != '' && resultreceUser[0].wxtoken != null) {
															accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
																if(!err) {
																	accesstoken = resultaccesstoken[0].access_token;
																	console.log('accesstoken=' + accesstoken);
																	Openid = resultreceUser[0].wxtoken;

																	SendtoWeChat(accesstoken, 'F', Openid, Id, currName, depo, 0,
																		resCompAlia, rescompName, '', 0, reqCompAlia, reqcompName, '', 0, creatTime, showname, servName, str,
																		function(err, resp, body) {
																			if(!err && body) {
																				resObj = JSON.parse(body);
																				console.log(resObj);
																			}
																		})
																}
															});
														}
													}
												});
											} 											
											else {
												accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
													if(!err) {
														accesstoken = resultaccesstoken[0].access_token;
														/*wmbbuserModel.getwxTokens(function(err, resulttoken) {
															if(!err) {
																resulttoken.forEach(function(u) {
																	console.log('user=' + u.user);
																	console.log('wxtoken=' + u.wxtoken);

																	SendtoWeChat(accesstoken, 'F', u.wxtoken, Id, currName, depo, 0,
																		resCompAlia, rescompName, '', 0, reqCompAlia, reqcompName, '', 0, creatTime, showname, servName, str,
																		function(err, resp, body) {
																			if(!err && body) {
																				resObj = JSON.parse(body);
																				console.log(resObj);
																			}
																		})
																});
															}
														});*/
														wmbbuserModel.getuserBy(function (err, resulttoken){
															if (!err) {
																resulttoken.forEach(function(u) {
																	console.log('user=' + u.user);
																	console.log('wxtoken=' + u.wxtoken);

																	SendtoWeChat(accesstoken, 'F', u.wxtoken, Id, currName, depo, 0,
																		resCompAlia, rescompName, '', 0, reqCompAlia, reqcompName, '', 0, creatTime, showname, servName, str,																																				 
																		function(err, resp, body) {
																			if(!err && body) {
																				resObj = JSON.parse(body);
																				console.log(resObj);
																			}
																		})
																});
															}
														});															
													}
												}); 
											}

										}
									});

								} else {
									res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
								}
							});
					} else {
						res.end('{\"err\":true,\"errMsg\":\"余额不足。\"}');
					}
				})
			} else {
				res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
			}
		});
	});

	//购买
	router.put('/buy/:cabDisp/', function(req, res) {
		var score, resObj, accesstoken, Type, resUser, resCompAlia, rescompName, resmobi, reqUser, reqCompAlia, reqcompName, reqmobi, depo, curr,
			Openid, Id, currName, depo, stat, certStat, expiTime, Touser, balance, creatTime, showname, servName;
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
			if(result) {
				cabDepoModel.getcabResidual(req.body.userName, null, function(err, resResi) { //此处修改一下
					cabDispModel.getCabDisp(req.params.cabDisp, function(err, result) {
						var tmp = '';
						if(result[0].curr == 1) {
							result[0].allDepo <= resResi[0].residual ? tmp = 1 : tmp = 0;
							balance = resResi[0].residual - result[0].allDepo;
						} else {
							result[0].allDepo <= resResi[0].resiUsd ? tmp = 1 : tmp = 0;
							balance = resResi[0].resiUsd - result[0].allDepo;
						}
						resUser = result[0].resUser;
						resCompAlia = result[0].resCompAlia;
						rescompName = result[0].rescompName;
						reqUser = result[0].reqUser;
						reqCompAlia = resResi[0].CompAlia;
						reqcompName = resResi[0].compName;
						curr = result[0].currCos;
						depo = result[0].allDepoCos;
						//stat = result[0].stat;
						//expiTime = result[0].expiTime;
						creatTime = result[0].creatTime;
						Id = req.params.cabDisp;
						resmobi = result[0].resmobi;
						reqmobi = result[0].reqmobi;
						servName = result[0].servName;
						//Touser = result[0].sendTo;
						if(result[0].currCos == 1) {
							currName = '¥';
						} else {
							currName = '$';
						}

						if(req.body.NonDep == 1) {
							cabDispModel.buyCabDisp(req.params.cabDisp, msg.user, req.body.inldType, req.body.NonDep, function(err, result2) {
								if(result2.affectedRows) {
									//res.end('{\"err\":false,\"errMsg\":\"\",\"cabDisp\":' + req.params.cabDisp + '}');
									perscoreModel.getperscorebyType('BCW', function(err, resultscore) {
										if(resultscore.length) {
											score = resultscore[0].score;
											perscoreModel.newperscore(msg.user, 'BCW', req.params.cabDisp, '购买舱位', function(err, newresult) {
												if(!err) {
													res.end('{"err":false,"errMsg":"","cabDisp":' + req.params.cabDisp + ',"score":' + score + '}');
												} else {
													res.end('{"err":false,"errMsg":"","cabDisp":' + req.params.cabDisp + ',"score":0}');
												}
											});
										} else {
											res.end('{"err":false,"errMsg":"","cabDisp":' + req.params.cabDisp + ',"score":0}');
										}
									});

									wmbbuserModel.getwxTokenByuser(msg.user, function(err, resultpayUser) {
										console.log('resultpayUser=' + JSON.stringify(resultpayUser));
										if(resultpayUser.length > 0) {
											if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
												accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
													if(!err) {
														accesstoken = resultaccesstoken[0].access_token;
														//console.log('accesstoken='+accesstoken);
														Openid = resultpayUser[0].wxtoken;
														console.log('Openid=' + Openid);
														//						accesstoken, type, openid,Id,currName,depo,stat,CompAlia,compName,creatTime,
														SendtoWeChat(accesstoken, 'F', Openid, Id, currName, depo, 10,
															resCompAlia, rescompName, resmobi, 0, reqCompAlia, reqcompName, reqmobi, 0, creatTime, showname, servName,
															function(err, resp, body) {
																if(!err && body) {
																	resObj = JSON.parse(body);
																	console.log(resObj);
																}
															})
													}
												});
											}
										}
									});

									wmbbuserModel.getwxTokenByuser(resUser, function(err, resultpayUser) {
										console.log('resultpayUser=' + JSON.stringify(resultpayUser));
										if(resultpayUser.length > 0) {
											if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
												accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
													if(!err) {
														accesstoken = resultaccesstoken[0].access_token;
														//console.log('accesstoken='+accesstoken);
														Openid = resultpayUser[0].wxtoken;
														console.log('Openid=' + Openid);
														SendtoWeChat(accesstoken, 'S', Openid, Id, currName, depo, 10,
															resCompAlia, rescompName, resmobi, 0, reqCompAlia, reqcompName, reqmobi, 0, creatTime, showname, servName, '',
															function(err, resp, body) {
																if(!err && body) {
																	resObj = JSON.parse(body);
																	console.log(resObj);
																}
															})
													}
												});
											}
										}
									});

								} else {
									res.end('{"err":true,"errMsg":"该舱位不存在或被人购买。"}');
								}
							});
						} else if(tmp) {
							cabDispModel.buyCabDisp(req.params.cabDisp, msg.user, req.body.inldType, req.body.NonDep, function(err, result2) {
								if(result2.affectedRows) {
									cabDispModel.addDepoRes(msg.user, msg.comp, req.params.cabDisp, 0, 5, result[0].curr, 0 - result[0].allDepo, balance, '购买舱位所用定金');
									//res.end('{\"err\":false,\"errMsg\":\"\",\"cabDisp\":' + req.params.cabDisp + '}');
									perscoreModel.getperscorebyType('BCW', function(err, resultscore) {
										if(resultscore.length) {
											score = resultscore[0].score;
											perscoreModel.newperscore(msg.user, 'BCW', req.params.cabDisp, '购买舱位', function(err, newresult) {
												if(!err) {
													res.end('{"err":false,"errMsg":"","cabDisp":' + req.params.cabDisp + ',"score":' + score + '}');
												} else {
													res.end('{"err":false,"errMsg":"","cabDisp":' + req.params.cabDisp + ',"score":0}');
												}
											});
										} else {
											res.end('{"err":false,"errMsg":"","cabDisp":' + req.params.cabDisp + ',"score":0}');
										}
									});

									wmbbuserModel.getwxTokenByuser(msg.user, function(err, resultpayUser) {
										console.log('resultpayUser=' + JSON.stringify(resultpayUser));
										if(resultpayUser.length > 0) {
											if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
												accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
													if(!err) {
														accesstoken = resultaccesstoken[0].access_token;
														//console.log('accesstoken='+accesstoken);
														Openid = resultpayUser[0].wxtoken;
														console.log('Openid=' + Openid);
														//accesstoken, type, openid,Id,currName,depo,stat,CompAlia,compName,creatTime
														SendtoWeChat(accesstoken, 'F', Openid, Id, currName, depo, 10,
															resCompAlia, rescompName, resmobi, 0, reqCompAlia, reqcompName, reqmobi, 0, creatTime, showname, servName, '',
															function(err, resp, body) {
																if(!err && body) {
																	resObj = JSON.parse(body);
																	console.log(resObj);
																}
															})
													}
												});
											}
										}
									});

									wmbbuserModel.getwxTokenByuser(resUser, function(err, resultpayUser) {
										console.log('resultpayUser=' + JSON.stringify(resultpayUser));
										if(resultpayUser.length > 0) {
											if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
												accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
													if(!err) {
														accesstoken = resultaccesstoken[0].access_token;
														//console.log('accesstoken='+accesstoken);
														Openid = resultpayUser[0].wxtoken;
														console.log('Openid=' + Openid);
														SendtoWeChat(accesstoken, 'S', Openid, Id, currName, depo, 10,
															resCompAlia, rescompName, resmobi, 0, reqCompAlia, reqcompName, reqmobi, 0, creatTime, showname, servName, '',
															function(err, resp, body) {
																if(!err && body) {
																	resObj = JSON.parse(body);
																	console.log(resObj);
																}
															})
													}
												});
											}
										}
									});
								} else {
									res.end('{\"err\":true,\"errMsg\":\"该舱位不存在或被人购买。\"}');
								}
							});
						} else {
							res.end('{\"err\":true,\"errMsg\":\"余额不足。\"}');
						}
					});
				});
			} else {
				res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
			}
		});
	});

	//修改状态
	router.put('/chgStat/:cabDisp/', function(req, res) {
		var reqCompAlia, resCompAlia, reqcompName, rescompName, resUser, reqUser, resmobi, reqmobi, currName, creatTime,
			servName, Id, Openid, resObj, depo, accesstoken;
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
			if(result) {
				console.log('stat=' + req.body.stat);
				Id = req.params.cabDisp;
				cabDispModel.getCabDisp(req.params.cabDisp, function(err, result) {
					if(result[0].currCos == 1) {
						currName = '¥';
					} else {
						currName = '$';
					}

					depo = result[0].allDepoCos;
					reqCompAlia = result[0].reqCompAlia;
					resCompAlia = result[0].resCompAlia;
					reqcompName = result[0].reqcompName;
					rescompName = result[0].rescompName;
					resUser = result[0].resUser;
					reqUser = result[0].reqUser;
					creatTime = result[0].creatTime;
					resmobi = result[0].resmobi;
					reqmobi = result[0].reqmobi;
					servName = result[0].servName;
					if(req.body.stat == '60') {
						if(msg.user == result[0].resUser) {
							cabDispModel.chgStat60(req.params.cabDisp, function(err, resChg) {
								if(!err) {
									cabDispModel.addDepoRes(msg.user, msg.comp, req.params.cabDisp, 0, 6, result[0].curr, result[0].allDepo, result[0].resbalance + result[0].allDepo, '舱位展示取消，定金退还');
									//user, comp, ID, bID, cabType, curr, amount, balance, labe,

									wmbbuserModel.getwxTokenByuser(resUser, function(err, resultpayUser) {
										console.log('resultpayUser=' + JSON.stringify(resultpayUser));
										if(resultpayUser.length > 0) {
											if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
												accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
													if(!err) {
														accesstoken = resultaccesstoken[0].access_token;
														//console.log('accesstoken='+accesstoken);
														Openid = resultpayUser[0].wxtoken;
														console.log('Openid=' + Openid);
														//accesstoken, type, openid,Id,currName,depo,stat,CompAlia,compName,creatTime,
														SendtoWeChat(accesstoken, 'S', Openid, Id, currName, depo, 60,
															resCompAlia, rescompName, resmobi, 0, reqCompAlia, reqcompName, reqmobi, 0, creatTime, 1, servName, '',
															function(err, resp, body) {
																if(!err && body) {
																	resObj = JSON.parse(body);
																	console.log(resObj);
																}
															})
													}
												});
											}
										}
									});

									wmbbuserModel.getwxTokenByuser(reqUser, function(err, resultpayUser) {
										console.log('resultpayUser=' + JSON.stringify(resultpayUser));
										if(resultpayUser.length > 0) {
											if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
												accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
													if(!err) {
														accesstoken = resultaccesstoken[0].access_token;
														//console.log('accesstoken='+accesstoken);
														Openid = resultpayUser[0].wxtoken;
														console.log('Openid=' + Openid);
														//accesstoken, type, openid,Id,currName,depo,stat,CompAlia,compName,creatTime,
														SendtoWeChat(accesstoken, 'S', Openid, Id, currName, depo, 60,
															resCompAlia, rescompName, resmobi, 0, reqCompAlia, reqcompName, reqmobi, 0, creatTime, 1, servName, '',
															function(err, resp, body) {
																if(!err && body) {
																	resObj = JSON.parse(body);
																	console.log(resObj);
																}
															})
													}
												});
											}
										}
									});

									res.end('{"err":false,"errMsg":"","cabDisp":' + req.params.cabDisp + '}');
								} else {
									res.end('{"err":true,"errMsg":"' + resChg + '"}');
								}
							})
						} else {
							res.end('{"err":true,"errMsg":"无撤销权限。"}');
						}
					} else if(req.body.stat == '40') {
						cabDispModel.chgStat40(req.params.cabDisp, msg.user, function(err, resChg) {
							if(!err) {
								wmbbuserModel.getwxTokenByuser(resUser, function(err, resultpayUser) {
									console.log('resultpayUser=' + JSON.stringify(resultpayUser));
									if(resultpayUser.length > 0) {
										if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
											accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
												if(!err) {
													accesstoken = resultaccesstoken[0].access_token;
													//console.log('accesstoken='+accesstoken);
													Openid = resultpayUser[0].wxtoken;
													console.log('Openid=' + Openid);
													//accesstoken, type, openid,Id,currName,depo,stat,CompAlia,compName,creatTime,
													SendtoWeChat(accesstoken, 'S', Openid, Id, currName, depo, 40,
														resCompAlia, rescompName, resmobi, 0, reqCompAlia, reqcompName, reqmobi, 0, creatTime, 1, servName, '',
														function(err, resp, body) {
															if(!err && body) {
																resObj = JSON.parse(body);
																console.log(resObj);
															}
														})
												}
											});
										}
									}
								});

								wmbbuserModel.getwxTokenByuser(reqUser, function(err, resultpayUser) {
									console.log('resultpayUser=' + JSON.stringify(resultpayUser));
									if(resultpayUser.length > 0) {
										if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
											accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
												if(!err) {
													accesstoken = resultaccesstoken[0].access_token;
													//console.log('accesstoken='+accesstoken);
													Openid = resultpayUser[0].wxtoken;
													console.log('Openid=' + Openid);
													//accesstoken, type, openid,Id,currName,depo,stat,CompAlia,compName,creatTime,
													SendtoWeChat(accesstoken, 'S', Openid, Id, currName, depo, 40,
														resCompAlia, rescompName, resmobi, 0, reqCompAlia, reqcompName, reqmobi, 0, creatTime, 1, servName, '',
														function(err, resp, body) {
															if(!err && body) {
																resObj = JSON.parse(body);
																console.log(resObj);
															}
														})
												}
											});
										}
									}
								});

								//取消不用退定金
								res.end('{"err":false,"errMsg":"","cabDisp":' + req.params.cabDisp + '}');
							} else {
								res.end('{"err":true,"errMsg":"' + resChg + '"}');
							}
						})
					} else {
						res.end('{"err":true,"errMsg":"操作异常。"}');
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//确认完成
	router.put('/chkFin/:cabDisp/', function(req, res) {
		var accesstoken, resObj, Openid, Id, curr, currName, showname, chkFin, depo,
			resUser, resCompAlia, rescompName, resmobi, reqUser, reqCompAlia, reqcompName, reqmobi, creatTime, servName;

		Id = req.params.cabDisp;
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
			console.log('msg=' + JSON.stringify(msg));
			if(result) {
				chkFin = req.body.chkFin;
				cabDispModel.getCabDisp(req.params.cabDisp, function(err, result) {
					console.log('result=' + JSON.stringify(result[0]));
					curr = result[0].currCos;
					depo = result[0].allDepoCos;
					resUser = result[0].resUser;
					resCompAlia = result[0].resCompAlia;
					rescompName = result[0].rescompName;
					reqUser = result[0].reqUser;
					reqCompAlia = result[0].reqCompAlia;
					reqcompName = result[0].reqcompName;
					creatTime = result[0].creatTime;
					resmobi = result[0].resmobi;
					reqmobi = result[0].reqmobi;
					servName = result[0].servName;
					if(msg.user == result[0].resUser || (msg.comp == result[0].resComp && msg.comp > 0)) { //确认操作方（供舱/发布）
						cabDispModel.resFin(req.params.cabDisp, req.body.chkFin, req.body.finDet, function(err, resFin) {
							if(!err) {
								if(resFin) {
									if(result[0].cabType == 1) {
										cabDispModel.addDepoRes(msg.user, msg.comp, req.params.cabDisp, result[0].repl, 2, result[0].curr, result[0].allDepo, result[0].resbalance + result[0].allDepo, '回盘供舱，定金退还');
										cabDispModel.addDepoRes(result[0].reqUser, result[0].reqComp, req.params.cabDisp, result[0].enqu, 1, result[0].curr, result[0].allDepo, result[0].reqbalance + result[0].allDepo, '询盘发起，定金退还');
									}
									if(result[0].cabType == 2) {
										cabDispModel.addDepoRes(msg.user, msg.comp, req.params.cabDisp, 0, 6, result[0].curr, result[0].allDepo, result[0].resbalance + result[0].allDepo, '展示舱位发起，定金退还');
										if(result[0].NonDep == 0) {
											cabDispModel.addDepoRes(result[0].reqUser, result[0].reqComp, req.params.cabDisp, 0, 5, result[0].curr, result[0].allDepo, result[0].reqbalance + result[0].allDepo, '购买舱位，定金退还');
										}
									}
								}
								if(curr == 1) {
									currName = '¥';
								} else {
									currName = '$';
								}

								wmbbuserModel.getwxTokenByuser(reqUser, function(err, resultpayUser) {
									console.log('result=' + JSON.stringify(resultpayUser));
									if(resultpayUser.length > 0) {
										if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
											accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
												if(!err) {
													accesstoken = resultaccesstoken[0].access_token;
													//console.log('accesstoken='+accesstoken);
													Openid = resultpayUser[0].wxtoken;
													//accesstoken,Openid,Id,currName,depo,stat,certStat,billNum,busTime,CompAlia
													SendtoWeChat(accesstoken, 'F', Openid, Id, currName, depo, 30,
														resCompAlia, rescompName, resmobi, chkFin, reqCompAlia, reqcompName, reqmobi, 0, creatTime, showname, servName, '',
														function(err, resp, body) {
															if(!err && body) {
																resObj = JSON.parse(body);
																console.log(resObj);
															}
														})
												}
											});
										}
									}
								});

								wmbbuserModel.getwxTokenByuser(resUser, function(err, resultpayUser) {
									console.log('result=' + JSON.stringify(resultpayUser));
									if(resultpayUser.length > 0) {
										if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
											accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
												if(!err) {
													accesstoken = resultaccesstoken[0].access_token;
													//console.log('accesstoken='+accesstoken);
													Openid = resultpayUser[0].wxtoken;
													//accesstoken,Openid,Id,currName,depo,stat,certStat,billNum,busTime,CompAlia
													SendtoWeChat(accesstoken, 'S', Openid, Id, currName, depo, 30,
														resCompAlia, rescompName, resmobi, chkFin, reqCompAlia, reqcompName, reqmobi, 0, creatTime, showname, servName, '',
														function(err, resp, body) {
															if(!err && body) {
																resObj = JSON.parse(body);
																console.log(resObj);
															}
														})
												}
											});
										}
									}
								});

								res.end('{\"err\":false,\"errMsg\":\"\",\"cabDisp\":' + req.params.cabDisp + '}');
							} else {
								res.end('{\"err\":true,\"errMsg\":\"' + resFin + '\"}');
							}
						});
					} else if(msg.user == result[0].reqUser || (msg.comp == result[0].reqComp && msg.comp > 0)) { //确认操作方（求舱/购买）
						cabDispModel.reqFin(req.params.cabDisp, req.body.chkFin, req.body.finDet, function(err, resFin) {
							if(!err) {
								if(resFin) {
									if(result[0].cabType == 1) {
										cabDispModel.addDepoRes(msg.user, msg.comp, req.params.cabDisp, result[0].repl, 2, result[0].curr, result[0].allDepo, result[0].resbalance + result[0].allDepo, '回盘供舱，定金退还');
										cabDispModel.addDepoRes(result[0].reqUser, result[0].reqComp, req.params.cabDisp, result[0], enqu, 1, result[0].curr, result[0].allDepo, result[0].reqbalance + result[0].allDepo, '询盘发起，定金退还');
									}
									if(result[0].cabType == 2) {
										cabDispModel.addDepoRes(result[0].resUser, result[0].resComp, req.params.cabDisp, 0, 6, result[0].curr, result[0].allDepo, result[0].resbalance + result[0].allDepo, '展示舱位发起，定金退还');
										if(result[0].NonDep == 0) {
											cabDispModel.addDepoRes(msg.user, msg.comp, req.params.cabDisp, 0, 5, result[0].curr, result[0].allDepo, result[0].reqbalance + result[0].allDepo, '购买舱位，定金退还');
										}
									}
								}
								if(curr == 1) {
									currName = '¥';
								} else {
									currName = '$';
								}

								wmbbuserModel.getwxTokenByuser(reqUser, function(err, resultpayUser) {
									console.log('result=' + JSON.stringify(resultpayUser));
									if(resultpayUser.length > 0) {
										if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
											accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
												if(!err) {
													accesstoken = resultaccesstoken[0].access_token;
													//console.log('accesstoken='+accesstoken);
													Openid = resultpayUser[0].wxtoken;
													//accesstoken, type, openid,Id,currName,depo,stat,CompAlia,compName,creatTime,
													SendtoWeChat(accesstoken, 'F', Openid, Id, currName, depo, 30,
														resCompAlia, rescompName, resmobi, 0, reqCompAlia, reqcompName, reqmobi, chkFin, creatTime, showname, servName, '',
														function(err, resp, body) {
															if(!err && body) {
																resObj = JSON.parse(body);
																console.log(resObj);
															}
														})
												}
											});
										}
									}
								});

								wmbbuserModel.getwxTokenByuser(resUser, function(err, resultpayUser) {
									console.log('result=' + JSON.stringify(resultpayUser));
									if(resultpayUser.length > 0) {
										if(resultpayUser[0].wxtoken != '' && resultpayUser[0].wxtoken != null) {
											accesstokenModel.getaccesstoken(function(err, resultaccesstoken) {
												if(!err) {
													accesstoken = resultaccesstoken[0].access_token;
													//console.log('accesstoken='+accesstoken);
													Openid = resultpayUser[0].wxtoken;
													//accesstoken,Openid,Id,currName,depo,stat,certStat,billNum,expiTime,busTime,CompAlia
													SendtoWeChat(accesstoken, 'S', Openid, Id, currName, depo, 30,
														resCompAlia, rescompName, resmobi, 0, reqCompAlia, reqcompName, reqmobi, chkFin, creatTime, showname, servName, '',
														function(err, resp, body) {
															if(!err && body) {
																resObj = JSON.parse(body);
																console.log(resObj);
															}
														})
												}
											});
										}
									}
								});
								res.end('{\"err\":false,\"errMsg\":\"\",\"cabDisp\":' + req.params.cabDisp + '}');
							} else {
								res.end('{\"err\":true,\"errMsg\":\"' + resFin + '\"}');
							}
						});
					} else {
						res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
					}
				});
			} else {
				res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
			}
		});
	});

	//添加备注
	router.put('/labe/:cabDisp/', function(req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
			if(result) {
				cabDispModel.getCabDisp(req.params.cabDisp, function(err, result) {
					if(msg.user == result[0].resUser || (msg.comp == result[0].resComp && msg.comp > 0)) { //确认操作方（供舱/发布）
						cabDispModel.resLabe(req.params.cabDisp, req.body.labe, function(err, resLabe) {
							if(!err) {
								res.end('{\"err\":false,\"errMsg\":\"\",\"cabDisp\":' + req.params.cabDisp + '}');
							} else {
								res.end('{\"err\":true,\"errMsg\":\"添加备注失败\"}');
							}
						});
					} else if(msg.user == result[0].reqUser || (msg.comp == result[0].reqComp && msg.comp > 0)) { //确认操作方（求舱/购买）
						cabDispModel.reqLabe(req.params.cabDisp, req.body.labe, function(err, resLabe) {
							if(!err) {
								res.end('{\"err\":false,\"errMsg\":\"\",\"cabDisp\":' + req.params.cabDisp + '}');
							} else {
								res.end('{\"err\":true,\"errMsg\":\"添加备注失败\"}');
							}
						});
					} else {
						res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
					}
				});
			} else {
				res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
			}
		});
	});

	//上传文件
	router.put('/upFile/:cabDisp/', function(req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
			if(result) {
				cabDispModel.getCabDisp(req.params.cabDisp, function(err, result) {
					if(msg.user == result[0].resUser || (msg.comp == result[0].resComp && msg.comp > 0)) { //确认操作方（供舱/发布）
						var resFile = path.join(__dirname, '../../../public/cabDisp/res') + req.params.cabDisp + path.extname(req.files.upFile.name);
						fs.rename(req.files.upFile.path, resFile, function(err) {
							resFile = '/cabDisp/res' + req.params.cabDisp + path.extname(req.files.upFile.name);
							cabDispModel.resFile(req.params.cabDisp, resFile, function(err, result) {
								if(result.affectedRows) {
									res.end('{\"err\":false,\"errMsg\":\"\",\"cabDisp\":' + req.params.cabDisp + '}');
								} else {
									res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
								}
							});
						});
					} else if(msg.user == result[0].reqUser || (msg.comp == result[0].reqComp && msg.comp > 0)) { //确认操作方（求舱/购买）
						var reqFile = path.join(__dirname, '../../../public/cabDisp/req') + req.params.cabDisp + path.extname(req.files.upFile.name);
						fs.rename(req.files.upFile.path, reqFile, function(err) {
							reqFile = '/cabDisp/req' + req.params.cabDisp + path.extname(req.files.upFile.name);
							cabDispModel.reqFile(req.params.cabDisp, reqFile, function(err, result) {
								if(result.affectedRows) {
									res.end('{\"err\":false,\"errMsg\":\"\",\"cabDisp\":' + req.params.cabDisp + '}');
								} else {
									res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
								}
							});
						});
					} else {
						res.end('{\"err\":true,\"errMsg\":\"操作异常。\"}');
					}
				});
			} else {
				res.end('{\"err\":true,\"errMsg\":\"登录失效。\"}');
			}
		});
	});
};